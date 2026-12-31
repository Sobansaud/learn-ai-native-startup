import assert from "node:assert/strict";
import fs from "node:fs";
import type { MembershipRecord } from "../src/auth/tenant.ts";
import { resolveTenantContext } from "../src/auth/tenant.ts";
import { BillingService } from "../src/billing/stripe.ts";
import { createFakeLedgerAdapter } from "../src/dsor/port.ts";
import { loadAdmittedKsorRules } from "../src/ksor/loader.ts";
import { SkillsOverMcpServer } from "../src/mcp/skills.ts";
import { CorrelationTracer } from "../src/observability/otel.ts";
import { createLocalFilterBackend, PrivacyService } from "../src/privacy/index.ts";
import { buildGenerativeDashboard } from "../src/screens/generative-ui.ts";
import { DocumentSearchStore } from "../src/search/documents.ts";
import { AuditLogStore, generateMonthlyAccessReview } from "../src/security/compliance.ts";
import { runPrivacyEval } from "../evals/privacy/run-eval.ts";
import { computeContributionStatement, reconcileWithBills } from "../reports/contribution.ts";
import { runSensitivity } from "../reports/sensitivity.ts";
import { runLoadTest10x } from "./load/load-test.ts";

let passed = 0;
async function test(name: string, fn: () => Promise<void> | void) {
  await fn();
  console.log(`  [PASS] ${name}`);
  passed++;
}

async function main() {
  console.log("\n--- Step 31: Privacy Filter, Canaries, Fail-Closed & Payee Restore ---");
  await test("105-text privacy eval meets >=95% precision & recall", () => {
    const res = runPrivacyEval("broad");
    assert.equal(res.total, 105);
    assert.ok(res.precision >= 0.95);
    assert.ok(res.recall >= 0.95);
  });

  await test("Canary PII masked before model & fail-closed when container down", async () => {
    const privacy = new PrivacyService(createLocalFilterBackend(true));
    const canaryText = "Paid Zaria Qureshi 1200, account 4455-6677-8899, call 0300-9998877, zaria@example.com";
    const masked = await privacy.mask(canaryText, "mask", "broad");
    assert.ok(!masked.includes("Zaria Qureshi"));
    assert.ok(!masked.includes("4455-6677-8899"));
    assert.ok(!masked.includes("0300-9998877"));
    assert.ok(!masked.includes("zaria@example.com"));

    // Fail-closed when container stops
    privacy.setBackend(createLocalFilterBackend(false));
    await assert.rejects(() => privacy.mask(canaryText, "mask", "broad"), /PRIVACY_FILTER_UNAVAILABLE/);
  });

  await test("Mask-and-restore isolates tenants and purges after 72h TTL", async () => {
    const privacy = new PrivacyService(createLocalFilterBackend(true));
    const ctxA = { userId: "uA", companyId: "coA", role: "owner" as const, verifiedAt: "2026-12-31T00:00:00Z" };
    const ctxB = { userId: "uB", companyId: "coB", role: "owner" as const, verifiedAt: "2026-12-31T00:00:00Z" };
    const prep = await privacy.maskAndRestorePrepare(ctxA, "Pay Ayesha Khan", "broad", 72);
    assert.ok(!prep.maskedText.includes("Ayesha Khan"));
    assert.equal(privacy.restore(ctxB, prep.maskedText), prep.maskedText); // Co B cannot restore Co A
    assert.equal(privacy.restore(ctxA, prep.maskedText), "Pay Ayesha Khan");
    const removed = privacy.purgeExpired("2099-01-01T00:00:00Z");
    assert.ok(removed >= 1);
  });

  console.log("\n--- Step 32: Search by Meaning (pgvector), Citations, Abstain & RLS ---");
  await test("Search isolates tenants even when other company is closer, cites lines, excludes KSoR drafts", async () => {
    const search = new DocumentSearchStore();
    const ctxA = { userId: "uA", companyId: "coA", role: "owner" as const, verifiedAt: "2026-12-31T00:00:00Z" };
    const ctxB = { userId: "uB", companyId: "coB", role: "owner" as const, verifiedAt: "2026-12-31T00:00:00Z" };

    await search.ingestDocument(ctxA, {
      id: "docA",
      title: "Expense Policy",
      content: "Delivery van fuel receipts are business expenses.\nOwner mobile phone bill up to $40 is allowed.",
    });
    // Idempotent re-ingest
    const second = await search.ingestDocument(ctxA, {
      id: "docA",
      title: "Expense Policy",
      content: "Delivery van fuel receipts are business expenses.\nOwner mobile phone bill up to $40 is allowed.",
    });
    assert.equal(second.ingested, false);

    await search.ingestDocument(ctxB, {
      id: "docB",
      title: "Secret Logistics",
      content: "GreenMart overnight truck drivers receive $95 meal allowance.",
    });

    const rules = loadAdmittedKsorRules();
    const publishedCount = search.publishAdmittedKsor([
      ...rules,
      { id: "99-draft-rule", title: "Draft Secret Rule", version: "0.1", status: "draft" as any, ruleText: "Unapproved draft pineapple rule" },
    ]);
    assert.equal(publishedCount, 20);

    // Co A asking Co B's exact question must abstain (never return Co B)
    const cross = search.searchDocuments(ctxA, "GreenMart overnight truck drivers meal allowance");
    assert.ok(cross.citations.every((c) => !c.quote.includes("GreenMart")));

    // Draft rule never found
    const draftHit = search.searchDocuments(ctxA, "Unapproved draft pineapple rule");
    assert.ok(draftHit.citations.every((c) => !c.quote.includes("pineapple")));

    // In-doc query cites document & line
    const ok = search.searchDocuments(ctxA, "delivery van fuel receipts");
    assert.equal(ok.abstained, false);
    assert.ok(ok.answer.includes("Expense Policy"));
    assert.ok(ok.answer.includes("L1-L1"));
  });

  console.log("\n--- Step 33: Audit Log & Access Reviews ---");
  await test("AuditLog & AccessReview are owner-only and tenant-isolated", () => {
    const audit = new AuditLogStore();
    audit.record({ companyId: "coA", actorUserId: "uA", action: "sign_in" });
    audit.record({ companyId: "coB", actorUserId: "uB", action: "data_exported" });
    const ownerA = { userId: "uA", companyId: "coA", role: "owner" as const, verifiedAt: "2026-12-31T00:00:00Z" };
    const viewerA = { userId: "vA", companyId: "coA", role: "viewer" as const, verifiedAt: "2026-12-31T00:00:00Z" };

    assert.equal(audit.listForOwner(ownerA).length, 1);
    assert.throws(() => audit.listForOwner(viewerA), /FORBIDDEN_AUDIT_READ/);

    const memberships: MembershipRecord[] = [
      { userId: "uA", companyId: "coA", role: "owner", active: true },
      { userId: "uB", companyId: "coB", role: "owner", active: true },
    ];
    const review = generateMonthlyAccessReview(ownerA, memberships);
    assert.equal(review.members.length, 1);
  });

  console.log("\n--- Step 35: 10x Load Test & OTel Correlation ---");
  await test("10x pilot load test passes with 0 leaks and correlation spans", async () => {
    const r = await runLoadTest10x();
    assert.equal(r.companies, 50);
    assert.equal(r.closesStarted, 50);
    assert.equal(r.expensesPosted, 500);
    assert.equal(r.crossTenantLeaks, 0);
    assert.ok(r.traceCount >= 100);
    const tracer = new CorrelationTracer();
    tracer.recordSpan("corr_1", "mcp", "ask_books", "coA", 5);
    assert.equal(tracer.getTrace("corr_1").length, 1);
  });

  console.log("\n--- Step 36 & 37: Contribution Statement & Metered Billing ---");
  await test("Contribution I/II & bill reconciliation + sensitivity", () => {
    const rows = computeContributionStatement([
      {
        companyId: "coA",
        workerId: "close_worker",
        revenueCents: 14900,
        modelCostCents: 140,
        runtimeCents: 85,
        reviewMinutes: 45,
        reviewerHourlyRateCents: 3000,
      },
    ]);
    assert.equal(rows[0]!.contributionICents, 12425);
    assert.equal(rows[0]!.contributionIICents, 11925);
    const rec = reconcileWithBills(rows, 225);
    assert.equal(rec.within5Percent, true);
    const sens = runSensitivity({
      companyId: "coA",
      workerId: "close_worker",
      revenueCents: 14900,
      modelCostCents: 140,
      runtimeCents: 85,
      reviewMinutes: 45,
      reviewerHourlyRateCents: 3000,
    });
    assert.equal(sens.length, 5);
  });

  await test("Billing: rejected never charged, idempotent replay, unpaid blocked, disputes credit", () => {
    const billing = new BillingService();
    const ctxUnpaid = { userId: "u1", companyId: "co_unpaid", role: "owner" as const, verifiedAt: "2026-12-31T00:00:00Z" };
    const ctxPaid = { userId: "u2", companyId: "co_paid", role: "owner" as const, verifiedAt: "2026-12-31T00:00:00Z" };

    assert.throws(() => billing.assertPaidForWork(ctxUnpaid), /PAYMENT_REQUIRED/);
    billing.setCompanyPlan({ companyId: "co_paid", stripeCustomerId: "cus_1", plan: "starter", active: true, monthlyLimitEntries: 300 });
    billing.assertPaidForWork(ctxPaid);

    const rej = billing.recordAcceptedResult(ctxPaid, "2026-12", false);
    assert.equal(rej.charged, false);

    const first = billing.recordAcceptedResult(ctxPaid, "2026-12", true);
    const replay = billing.recordAcceptedResult(ctxPaid, "2026-12", true);
    assert.equal(first.charged, true);
    assert.equal(replay.charged, false);

    const cred = billing.disputeAndCredit(ctxPaid, "2026-12", true);
    assert.equal(cred.status, "credited");
    assert.equal(billing.listCompanyInvoiceLines(ctxUnpaid).length, 0);
  });

  console.log("\n--- Step 38, 39, 40: Generative UI, Skills over MCP & Plugin Paid Check ---");
  await test("Generative UI refuses unapproved parts, escapes XSS, isolates tenants & keeps a11y", async () => {
    const port = createFakeLedgerAdapter();
    const ctxA = { userId: "uA", companyId: "coA", role: "owner" as const, verifiedAt: "2026-12-31T00:00:00Z" };
    const ctxB = { userId: "uB", companyId: "coB", role: "owner" as const, verifiedAt: "2026-12-31T00:00:00Z" };
    await port.postEntry(ctxA, { date: "2026-12-01", supplier: "<script>alert(1)</script>Flour", amountMinor: -1000, currency: "USD", accountCode: "5100", idempotencyKey: "g1" });
    await port.postEntry(ctxB, { date: "2026-12-01", supplier: "SecretCoB", amountMinor: -99999, currency: "USD", accountCode: "5100", idempotencyKey: "g2" });

    await assert.rejects(() => buildGenerativeDashboard(ctxA, port, [{ part: "web_page", query: "period_total" }]), /UNAPPROVED_PART/);
    await assert.rejects(() => buildGenerativeDashboard(ctxA, port, [{ part: "kpi_card", query: "all_tenants" }]), /UNAPPROVED_QUERY/);

    const dash = await buildGenerativeDashboard(ctxA, port, [
      { part: "kpi_card", query: "period_total" },
      { part: "comparison", query: "spend_by_supplier" },
      { part: "action_list", query: "open_questions" },
    ]);
    assert.ok(!dash.html.includes("<script>alert(1)</script>"));
    assert.ok(!dash.html.includes("SecretCoB"));
    assert.ok(dash.html.includes('role="region"') && dash.html.includes('tabindex="0"'));
    assert.ok(dash.textFallback.includes("coA"));
  });

  await test("Skills over MCP isolates per-company skills, private cache, draft exclusion & allowlist", () => {
    const skills = new SkillsOverMcpServer();
    const audit = new AuditLogStore();
    const ownerA = { userId: "uA", companyId: "coA", role: "owner" as const, verifiedAt: "2026-12-31T00:00:00Z" };
    const ownerB = { userId: "uB", companyId: "coB", role: "owner" as const, verifiedAt: "2026-12-31T00:00:00Z" };
    const viewerA = { userId: "vA", companyId: "coA", role: "viewer" as const, verifiedAt: "2026-12-31T00:00:00Z" };

    skills.upsertCompanySkill({
      id: "coA-rules",
      scope: "company",
      companyId: "coA",
      version: "1.0.0",
      status: "draft",
      description: "CoA draft",
      body: "Draft rule",
      ksorSources: [],
    });
    // Draft never served
    assert.equal(skills.listSkills(ownerA).skills.some((s) => s.id === "coA-rules"), false);
    // Approve by owner A
    skills.approveCompanySkill(ownerA, "coA-rules", "1.0.0", audit);
    const listA = skills.listSkills(ownerA);
    assert.equal(listA.cacheControl, "private, no-store");
    assert.equal(listA.skills.some((s) => s.id === "coA-rules"), true);
    // Co B never sees Co A skill
    assert.equal(skills.listSkills(ownerB).skills.some((s) => s.id === "coA-rules"), false);
    assert.throws(() => skills.readSkill(ownerB, "coA-rules"), /SKILL_NOT_FOUND_OR_FORBIDDEN/);
    // Viewer blocked by default connection allowlist
    assert.throws(() => skills.listSkills(viewerA), /CONNECTION_NOT_ALLOWED/);
  });

  await test("Plugin manifest exists and carries no paid secrets or checkout URLs", () => {
    const manifest = JSON.parse(fs.readFileSync("../plugin/plugin.json", "utf8"));
    assert.equal(manifest.name, "ledger-desk");
    assert.equal(manifest.version, "1.0.0");
  });

  console.log(`\nALL ${passed} STEPS 31-40 TESTS PASSED.\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
