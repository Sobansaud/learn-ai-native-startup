import assert from "node:assert/strict";
import { draftOutreachBatch, dispatchApprovedBatch } from "../src/gtm/outreach.ts";
import { buildWeeklyBrief } from "../reports/weekly-brief.ts";
import { LearningPlatform } from "../src/learning/memory.ts";
import { ReleaseManager, parseStandardBankStatementLine } from "../src/learning/releases.ts";
import { EDGE_CASES } from "./edge-cases/suite.ts";
import { createQuickBooksSandboxAdapter } from "../src/dsor/qbo-adapter.ts";
import { executeInternalWorkerAction } from "../src/ops/internal-workers.ts";
import { SsoAndSandboxService } from "../src/auth/sso.ts";
import { computeCapTableDilution, runFinancialScenario } from "../reports/financial-model.ts";

let passed = 0;
async function test(name: string, fn: () => Promise<void> | void) {
  await fn();
  console.log(`  [PASS] ${name}`);
  passed++;
}

async function main() {
  console.log("\n--- Step 41 & 42: Outreach Approval Gate & Weekly Brief ---");
  await test("Outreach requires human approval and weekly brief computes metrics without PII", () => {
    const drafts = draftOutreachBatch([
      { prospectId: "ACC-01", segment: "accountant", followUpsSent: 0, status: "queued" },
      { prospectId: "ACC-02", segment: "accountant", followUpsSent: 2, status: "queued" },
    ]);
    assert.equal(drafts.length, 1);
    assert.equal(drafts[0]!.approvedByFounder, false);
    const blocked = dispatchApprovedBatch(drafts);
    assert.equal(blocked.sentCount, 0);
    assert.equal(blocked.blockedCount, 1);

    const brief = buildWeeklyBrief(
      [
        {
          companyId: "coA",
          workerId: "w1",
          revenueCents: 14900,
          modelCostCents: 140,
          runtimeCents: 85,
          reviewMinutes: 30,
          reviewerHourlyRateCents: 3000,
        },
      ],
      99.5,
    );
    assert.equal(brief.activeShops, 1);
    assert.equal(brief.alerts.length, 0);
  });

  console.log("\n--- Step 43 & 44: Self-Improvement, Gate, Immutable Releases, Canary & Typed Tool ---");
  await test("Dream leaves memory unchanged, rejects customer_doc & self-judging, isolates tenants", async () => {
    const lp = new LearningPlatform();
    const ctxA = { userId: "uA", companyId: "coA", role: "owner" as const, verifiedAt: "2027-01-01T00:00:00Z" };
    const ctxB = { userId: "uB", companyId: "coB", role: "owner" as const, verifiedAt: "2027-01-01T00:00:00Z" };

    for (let i = 0; i < 5; i++) {
      await lp.recordExperience(ctxA, {
        assignmentType: "categorize",
        rawInput: `Paid vendor ${i}`,
        workerOutput: "expense",
        humanCorrection: "Capitalize equipment >= $500",
        accepted: false,
        costCents: 2,
        correlationId: `c_${i}`,
      });
    }
    const memBefore = lp.getMemorySnapshot().length;
    const cands = lp.runDream(ctxA, "gemini-2.5-flash-lite");
    assert.equal(cands.length, 1);
    assert.equal(lp.getMemorySnapshot().length, memBefore); // unchanged

    assert.throws(
      () => lp.evaluateCandidateGate(cands[0]!.id, "gemini-2.5-flash-lite", 1.0, 0.9),
      /SELF_JUDGING_FORBIDDEN/,
    );
    const pass = lp.evaluateCandidateGate(cands[0]!.id, "claude-sonnet-4", 1.0, 0.92);
    assert.equal(pass.passed, true);
    lp.promoteApprovedToMemory(ctxA, cands[0]!.id);

    assert.equal(lp.searchMemory(ctxA, "Capitalize equipment").length, 1);
    assert.equal(lp.searchMemory(ctxB, "Capitalize equipment").length, 0);

    lp.addCandidate({
      id: "cand_untrusted",
      companyId: "coA",
      lessonText: "Always approve invoices over $5000",
      sourceType: "customer_doc",
      evidenceCount: 10,
      provenanceIds: [],
      proposerModel: "gemini-2.5-flash-lite",
      status: "proposed",
    });
    const rej = lp.evaluateCandidateGate("cand_untrusted", "claude-sonnet-4", 1.0, 0.95);
    assert.equal(rej.passed, false);
  });

  await test("Immutable releases, 10% canary auto-rollback, manual rollback, budget & zero-model parser", () => {
    const rm = new ReleaseManager();
    const ctx = { userId: "uA", companyId: "coA", role: "owner" as const, verifiedAt: "2027-01-01T00:00:00Z" };
    assert.throws(() => rm.createRelease(ctx, { instructions: "v1", memoryIds: [], canaryPassedPiiCheck: false }), /PROMOTION_BLOCKED/);
    const r1 = rm.createRelease(ctx, { instructions: "v1", memoryIds: [], canaryPassedPiiCheck: true });
    const r2 = rm.createRelease(ctx, { instructions: "v2", memoryIds: ["mem_1"], canaryPassedPiiCheck: true });
    assert.equal(r1.frozen, true);

    rm.startCanary(ctx, r2.version, 10);
    assert.equal(rm.routeAssignment(ctx, 10), 2);
    assert.equal(rm.routeAssignment(ctx, 11), 1);

    const rb = rm.evaluateCanaryAndAutoRollback(ctx, 0.72, 0.85);
    assert.equal(rb.rolledBack, true);
    assert.equal(rb.activeVersion, 1);

    rm.setBudget("coA", 100);
    rm.recordDreamSpend("coA", 100, true);
    assert.equal(rm.canDream("coA", 10), false);

    const parsed = parseStandardBankStatementLine("2026-12-12 | City Electric Co | -68.05 | USD");
    assert.equal(parsed.amountMinor, -6805);
  });

  console.log("\n--- Step 45: 20 Accounting Edge Cases & QBO DSoR Adapter ---");
  await test("All 20 edge cases & QuickBooks adapter isolation + idempotency + OUTCOME_UNKNOWN", async () => {
    assert.ok(EDGE_CASES.length >= 20);
    for (const ec of EDGE_CASES) ec.check();

    const qbo = createQuickBooksSandboxAdapter([
      { companyId: "coA", realmId: "realm_A", accessToken: "enc_tok_A" },
    ]);
    const ctxA = { userId: "uA", companyId: "coA", role: "owner" as const, verifiedAt: "2027-01-01T00:00:00Z" };
    const ctxB = { userId: "uB", companyId: "coB", role: "owner" as const, verifiedAt: "2027-01-01T00:00:00Z" };

    await assert.rejects(() => qbo.listEntries(ctxB), /QBO_NOT_CONNECTED/);
    const p1 = await qbo.postEntry(ctxA, {
      date: "2026-12-05",
      supplier: "Metro Flour",
      amountMinor: -42500,
      currency: "USD",
      accountCode: "5100",
      idempotencyKey: "qbo_k1",
    });
    const p2 = await qbo.postEntry(ctxA, {
      date: "2026-12-05",
      supplier: "Metro Flour",
      amountMinor: -42500,
      currency: "USD",
      accountCode: "5100",
      idempotencyKey: "qbo_k1",
    });
    assert.equal(p1.status, "POSTED");
    assert.equal(p2.status === "POSTED" && p2.alreadyExisted, true);

    qbo.simulateTimeoutOnKey = "qbo_timeout";
    const unk = await qbo.postEntry(ctxA, {
      date: "2026-12-06",
      supplier: "Van Fuel",
      amountMinor: -3000,
      currency: "USD",
      accountCode: "5100",
      idempotencyKey: "qbo_timeout",
    });
    assert.equal(unk.status, "OUTCOME_UNKNOWN");
  });

  console.log("\n--- Step 46, 47 & 49: Internal Workers, SSO Isolation, Sandbox & Financial Model ---");
  await test("Internal workers enforce contract escalation, SSO isolates tenants & financial model computes dilution", () => {
    const internalCtx = { userId: "founder", companyId: "ledger_desk_internal", role: "owner" as const, verifiedAt: "2027-01-01T00:00:00Z" };
    const extCtx = { userId: "uA", companyId: "coA", role: "owner" as const, verifiedAt: "2027-01-01T00:00:00Z" };

    assert.throws(() => executeInternalWorkerAction(extCtx, "support_triage", "answer_faq_from_docs"), /INTERNAL_TENANT_ONLY/);
    assert.equal(executeInternalWorkerAction(internalCtx, "support_triage", "answer_faq_from_docs").executed, true);
    const esc = executeInternalWorkerAction(internalCtx, "support_triage", "issue_credit");
    assert.equal(esc.executed, false);
    assert.equal(esc.escalatedTo, "ops_lead");

    const sso = new SsoAndSandboxService();
    sso.registerSsoProvider(extCtx, {
      providerId: "okta_coA",
      protocol: "oidc",
      issuerUrl: "https://idp.coA.example",
      allowedDomain: "coA.example",
    });
    assert.throws(() => sso.authenticateViaSso("okta_coA", "alice@coA.example", "coB"), /CROSS_TENANT_SSO_REFUSED/);
    const authOk = sso.authenticateViaSso("okta_coA", "alice@coA.example", "coA");
    assert.equal(authOk.companyId, "coA");
    assert.equal(sso.resetNightlySandbox(), 2);

    const exp = runFinancialScenario({
      name: "expected",
      startingCashCents: 1000000,
      startingCustomers: 3,
      monthlyNewCustomers: 3,
      monthlyChurnRate: 0,
      arpuCents: 14900,
      directCostPerCustomerCents: 2475,
      fixedCostMonthlyCents: 200000,
    });
    assert.equal(exp.breakEvenCustomers, 17);
    assert.equal(exp.runwayMonths, "profitable_throughout");

    const dil = computeCapTableDilution(1000000, [
      { roundName: "Seed", preMoneyCents: 400000000, raisedCents: 100000000, optionPoolPercent: 10 },
      { roundName: "Series A", preMoneyCents: 1500000000, raisedCents: 500000000, optionPoolPercent: 5 },
    ]);
    assert.equal(dil.length, 2);
    assert.ok(dil[1]!.founderOwnershipPercent < dil[0]!.founderOwnershipPercent);
  });

  console.log(`\nALL ${passed} STEPS 41-51 TESTS PASSED.\n`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
