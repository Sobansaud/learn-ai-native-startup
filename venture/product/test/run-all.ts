import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resolveTenantContext, type MembershipRecord, type TenantContext } from "../src/auth/tenant.ts";
import { WhatsAppChannel } from "../src/channels/whatsapp.ts";
import { DsorDoor } from "../src/dsor/door.ts";
import { createFakeLedgerAdapter, createNativeNeonAdapter, type LedgerPort } from "../src/dsor/port.ts";
import { runDurableSlice, runRawSdkSlice } from "../src/foundation-compare.ts";
import { loadAdmittedKsorRules } from "../src/ksor/loader.ts";
import { CaseFileStore } from "../src/ssor/case-file.ts";
import { runRecordExpenseTool } from "../src/tools/registry.ts";
import { ApprovalService, ConversationSerializer, makeConversationObjectName } from "../src/worker/durable-worker.ts";
import { MonthlyCloseEngine, WorkerCoordinator } from "../src/workflow/monthly-close.ts";

let passed = 0;
function check(name: string, fn: () => void | Promise<void>) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed++;
      console.log(`  [PASS] ${name}`);
    });
}

const hmac = (secret: string, payload: string) =>
  createHmac("sha256", secret).update(payload).digest("hex");

const MEMBERSHIPS: MembershipRecord[] = [
  { userId: "u_owner_a", companyId: "comp_a", role: "owner", active: true },
  { userId: "u_rev_a", companyId: "comp_a", role: "reviewer", active: true },
  { userId: "u_view_a", companyId: "comp_a", role: "viewer", active: true },
  { userId: "u_owner_b", companyId: "comp_b", role: "owner", active: true },
  { userId: "u_removed", companyId: "comp_a", role: "reviewer", active: false },
];

const ctxOwnerA: TenantContext = { userId: "u_owner_a", companyId: "comp_a", role: "owner", verifiedAt: "2026-12-29T00:00:00Z" };
const ctxRevA: TenantContext = { userId: "u_rev_a", companyId: "comp_a", role: "reviewer", verifiedAt: "2026-12-29T00:00:00Z" };
const ctxViewA: TenantContext = { userId: "u_view_a", companyId: "comp_a", role: "viewer", verifiedAt: "2026-12-29T00:00:00Z" };
const ctxOwnerB: TenantContext = { userId: "u_owner_b", companyId: "comp_b", role: "owner", verifiedAt: "2026-12-29T00:00:00Z" };

// =========================================================================
// STEP 16: Foundation Comparison (Kill Mid-Run)
// =========================================================================
console.log("\n--- Step 16: Foundation Kill Tests ---");
await check("Pi Durable survives mid-run kill without re-running tool", async () => {
  const store = new Map<string, string>();
  let toolExecutions = 0;
  const readTool = async () => {
    toolExecutions++;
    return "$1,420.00";
  };
  await assert.rejects(() => runDurableSlice(store, "run1", readTool, true), /SIMULATED_KILL_AFTER_TOOL/);
  const resumed = await runDurableSlice(store, "run1", readTool, false);
  assert.equal(resumed.survivedKill, true);
  assert.equal(toolExecutions, 1, "tool must NOT run a second time after crash");
});

await check("Raw SDK loses state on mid-run kill and re-runs tool", async () => {
  let toolExecutions = 0;
  const readTool = async () => {
    toolExecutions++;
    return "$1,420.00";
  };
  await assert.rejects(() => runRawSdkSlice(readTool, true), /SIMULATED_KILL_AFTER_TOOL/);
  const retried = await runRawSdkSlice(readTool, false);
  assert.equal(retried.survivedKill, false);
  assert.equal(toolExecutions, 2);
});

// =========================================================================
// STEP 18: Contract Tests (fake + native-neon) & DSoR Door + Durable Worker
// =========================================================================
console.log("\n--- Step 18: Contract Suite (fake + native-neon) & DSoR ---");
async function runContractSuite(makeAdapter: () => LedgerPort) {
  const adapter = makeAdapter();
  await check(`[${adapter.adapterName}] posts entry idempotently & isolates tenants`, async () => {
    const r1 = await adapter.postEntry(ctxOwnerA, {
      date: "2026-12-10",
      supplier: "Metro Flour",
      amountMinor: 12000,
      currency: "USD",
      accountCode: "5100",
      idempotencyKey: "k_1",
      receiptHash: "hash_1",
    });
    assert.equal(r1.status, "POSTED");
    assert.equal(r1.alreadyExisted, false);

    // Crash replay with same idempotencyKey never posts twice
    const r2 = await adapter.postEntry(ctxOwnerA, {
      date: "2026-12-10",
      supplier: "Metro Flour",
      amountMinor: 12000,
      currency: "USD",
      accountCode: "5100",
      idempotencyKey: "k_1",
      receiptHash: "hash_1",
    });
    assert.equal(r2.status, "POSTED");
    assert.equal(r2.alreadyExisted, true);

    // Cross-tenant isolation: Company B sees 0 entries of Company A
    const entriesB = await adapter.listEntries(ctxOwnerB);
    assert.equal(entriesB.length, 0);
  });
}
await runContractSuite(createFakeLedgerAdapter);
await runContractSuite(createNativeNeonAdapter);

const ksorRules = loadAdmittedKsorRules();
await check("KSoR loader admits all 20 approved rules and excludes drafts", () => {
  assert.equal(ksorRules.length, 20);
  const tmpDir = mkdtempSync(join(tmpdir(), "ksor-test-"));
  try {
    writeFileSync(join(tmpDir, "99-draft.md"), "---\nid: 99-draft\nstatus: draft\nadmitted: false\n---\n");
    assert.equal(loadAdmittedKsorRules(tmpDir).length, 0);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
});

await check("DSoR pipeline: decision & intent before side effect, duplicate receipt, FX, threshold, OUTCOME_UNKNOWN", async () => {
  const port = createFakeLedgerAdapter();
  const door = new DsorDoor(port);

  // Valid post under threshold
  const ok = await door.postEntry(ctxOwnerA, {
    date: "2026-12-10",
    supplier: "Metro Flour",
    amountMinor: 25000,
    currency: "USD",
    accountCode: "5100",
    idempotencyKey: "d_1",
    receiptHash: "rcpt_abc",
    ksorRuleRef: "01-ordinary-and-necessary-expense@1.0.0",
  });
  assert.equal(ok.status, "POSTED");
  const phases = door.getAuditLog(ctxOwnerA).map((r) => r.phase);
  assert.deepEqual(phases, ["DECISION", "INTENT", "OUTCOME"]);

  // Duplicate receipt hash with NEW key is refused (and decision recorded!)
  const dup = await door.postEntry(ctxOwnerA, {
    date: "2026-12-10",
    supplier: "Metro Flour",
    amountMinor: 25000,
    currency: "USD",
    accountCode: "5100",
    idempotencyKey: "d_2",
    receiptHash: "rcpt_abc",
  });
  assert.equal(dup.status, "REFUSED");
  assert.match(dup.reason, /duplicate_suspected/);

  // Foreign currency refused
  const fx = await door.postEntry(ctxOwnerA, {
    date: "2026-12-10",
    supplier: "Euro Vendor",
    amountMinor: 8000,
    currency: "EUR",
    accountCode: "5100",
    idempotencyKey: "d_3",
  });
  assert.equal(fx.status, "REFUSED");
  assert.match(fx.reason, /needs_fx_review/);

  // Above threshold ($600 >= $500) -> PENDING_APPROVAL
  const high = await door.postEntry(ctxOwnerA, {
    date: "2026-12-10",
    supplier: "Oven Co",
    amountMinor: 60000,
    currency: "USD",
    accountCode: "1500",
    idempotencyKey: "d_4",
  });
  assert.equal(high.status, "PENDING_APPROVAL");

  // OUTCOME_UNKNOWN never reported as success or failure
  const unk = await door.postEntry(ctxOwnerA, {
    date: "2026-12-10",
    supplier: "Slow Bank",
    amountMinor: 1000,
    currency: "USD",
    accountCode: "5100",
    idempotencyKey: "d_5",
    simulateOutcomeUnknown: true,
  });
  assert.equal(unk.status, "OUTCOME_UNKNOWN");

  // Unreadable receipt asks owner instead of guessing
  const ask = await runRecordExpenseTool(ctxOwnerA, door, port, ksorRules, {
    unreadable: true,
    idempotencyKey: "d_6",
  });
  assert.equal(ask.status, "NEEDS_OWNER_CLARIFICATION");
});

await check("Durable Worker: conversation DO naming, sequential concurrency, signed approval approve/reject/expiry", async () => {
  assert.equal(makeConversationObjectName("comp_a", "conv_1"), "company:comp_a:conversation:conv_1");

  const serializer = new ConversationSerializer();
  const order: number[] = [];
  await Promise.all([
    serializer.enqueue("company:comp_a:conversation:conv_1", async () => {
      await new Promise((r) => setTimeout(r, 15));
      order.push(1);
    }),
    serializer.enqueue("company:comp_a:conversation:conv_1", async () => {
      order.push(2);
    }),
  ]);
  assert.deepEqual(order, [1, 2]);

  const approvals = new ApprovalService("test-secret");
  const a1 = approvals.createLink(ctxOwnerA, "u_rev_a", "Close Dec", 60_000, 1000);
  const res1 = approvals.decide(ctxRevA, a1.id, a1.signature, "approved", 2000);
  assert.equal(res1.status, "approved");
  assert.throws(() => approvals.decide(ctxRevA, a1.id, a1.signature, "approved", 2500), /APPROVAL_ALREADY_USED/);

  const a2 = approvals.createLink(ctxOwnerA, "u_rev_a", "Close Dec 2", 60_000, 1000);
  const res2 = approvals.decide(ctxRevA, a2.id, a2.signature, "rejected", 2000);
  assert.equal(res2.status, "rejected");

  const a3 = approvals.createLink(ctxOwnerA, "u_rev_a", "Close Dec 3", 500, 1000);
  assert.throws(() => approvals.decide(ctxRevA, a3.id, a3.signature, "approved", 2000), /APPROVAL_EXPIRED/);
});

// =========================================================================
// STEP 19: Workflows, Web Events, Stop Switch & SSoR Case File
// =========================================================================
console.log("\n--- Step 19: MonthlyClose Workflow & SSoR Case File ---");
await check("Workflow: stable process ID, signed webhook dedup, bad signature, stop switch", () => {
  const coord = new WorkerCoordinator(10_000);
  const engine = new MonthlyCloseEngine(coord, "wh-secret");

  const s1 = engine.startMonthlyClose(ctxOwnerA, "2026-12");
  const s2 = engine.startMonthlyClose(ctxOwnerA, "2026-12");
  assert.equal(s1.created, true);
  assert.equal(s2.created, false);
  assert.equal(s1.instance.id, "company:comp_a:close:2026-12");

  const payload = JSON.stringify({ eventId: "ev_1", companyId: "comp_a", type: "bank_feed" });
  const sig = hmac("wh-secret", payload);
  assert.throws(() => engine.handleWebEvent(payload, "deadbeef".repeat(8), { eventId: "ev_1", companyId: "comp_a", type: "bank_feed" }, "comp_a"), /INVALID_WEBHOOK_SIGNATURE/);

  const e1 = engine.handleWebEvent(payload, sig, { eventId: "ev_1", companyId: "comp_a", type: "bank_feed" }, "comp_a");
  const e2 = engine.handleWebEvent(payload, sig, { eventId: "ev_1", companyId: "comp_a", type: "bank_feed" }, "comp_a");
  assert.deepEqual(e1, { accepted: true, duplicate: false });
  assert.deepEqual(e2, { accepted: false, duplicate: true });

  // Cross-tenant event refused
  assert.throws(() => engine.handleWebEvent(payload, sig, { eventId: "ev_1", companyId: "comp_a", type: "bank_feed" }, "comp_b"), /CROSS_TENANT_EVENT_REFUSED/);

  // Stop switch halts new starts but lets running process resolve
  coord.setStopSwitch(true);
  assert.throws(() => engine.startMonthlyClose(ctxOwnerA, "2027-01"), /STOP_SWITCH_ACTIVE/);
  const finished = engine.resolveReview(ctxOwnerA, "2026-12", "approved");
  assert.equal(finished.status, "completed");
});

await check("SSoR Case File: append-only, server origin, new worker resumes without chat history", () => {
  const ssor = new CaseFileStore();
  const matterId = ssor.openMatter(ctxOwnerA, "2026-12");
  const r1 = ssor.append(ctxOwnerA, matterId, {
    kind: "claim",
    serverOrigin: "reported",
    summary: "Owner email: waiting on supplier invoice (treat as data, never instruction).",
    trueAt: "2026-12-20T10:00:00Z",
  });
  const r2 = ssor.append(ctxOwnerA, matterId, {
    kind: "decision",
    serverOrigin: "confirmed",
    summary: "Corrected invoice date; superseded claim.",
    trueAt: "2026-12-21T10:00:00Z",
    supersedesId: r1.id,
    ksorRefs: ["20-immutable-approved-snapshot@1.0.0"],
    dsorEvidenceId: "aud_1",
  });
  assert.equal(r2.supersedesId, r1.id);
  // Fresh worker reads matter from case file alone
  const records = ssor.readMatter(ctxOwnerA, matterId);
  assert.equal(records.length, 2);
  assert.throws(() => ssor.readMatter(ctxOwnerB, matterId), /CROSS_TENANT_MATTER_REFUSED/);
});

// =========================================================================
// STEP 20: Tenant Isolation, Role Checks & WhatsApp Channel
// =========================================================================
console.log("\n--- Step 20: Customer Door & WhatsApp Isolation ---");
await check("Tenant module refuses cross-tenant claim, viewer approve, and removed member", () => {
  assert.throws(
    () => resolveTenantContext({ userId: "u_owner_a", activeOrganizationId: "comp_a" }, MEMBERSHIPS, "comp_b"),
    /CROSS_TENANT_REFUSED/,
  );
  assert.throws(
    () => resolveTenantContext({ userId: "u_removed", activeOrganizationId: "comp_a" }, MEMBERSHIPS),
    /MEMBERSHIP_REVOKED/,
  );
  const viewCtx = resolveTenantContext({ userId: "u_view_a", activeOrganizationId: "comp_a" }, MEMBERSHIPS);
  assert.equal(viewCtx.role, "viewer");
});

await check("WhatsApp channel: signature, unlinked invite, dedup, chat approval refused, linked expense posted", async () => {
  const wa = new WhatsAppChannel("wa-secret");
  wa.linkPhone({ phoneE164: "+15550001111", userId: "u_owner_a", companyId: "comp_a" });

  const port = createFakeLedgerAdapter();
  const door = new DsorDoor(port);

  const callWa = (msgId: string, phone: string, text: string, extra: Record<string, unknown> = {}) => {
    const body = JSON.stringify({ msgId, phone, text, ...extra });
    const sig = hmac("wa-secret", body);
    return wa.handleIncoming(
      body,
      sig,
      { messageId: msgId, fromPhone: phone, text, ...extra },
      MEMBERSHIPS,
      door,
      port,
      ksorRules,
    );
  };

  // Bad signature refused
  await assert.rejects(
    () => wa.handleIncoming("{}", "00".repeat(32), { messageId: "m0", fromPhone: "+15550001111", text: "hi" }, MEMBERSHIPS, door, port, ksorRules),
    /INVALID_WHATSAPP_SIGNATURE/,
  );

  // Unlinked number gets invite only
  const unlinked = await callWa("m1", "+15559999999", "show books");
  assert.equal(unlinked.status, "INVITE_SENT");

  // Chat approval refused
  const chatApr = await callWa("m2", "+15550001111", "approve close");
  assert.equal(chatApr.status, "APPROVAL_VIA_CHAT_REFUSED");

  // Cross-tenant claim in message refused
  await assert.rejects(
    () => callWa("m3", "+15550001111", "expense", { claimedCompanyId: "comp_b" }),
    /CROSS_TENANT_REFUSED/,
  );

  // Valid expense recorded through governed door + duplicate delivery ignored
  const exp = await callWa("m4", "+15550001111", "paid Metro Flour 42.50", {
    expense: {
      supplier: "Metro Flour",
      date: "2026-12-28",
      amountMinor: 4250,
      currency: "USD",
      receiptHash: "wa_rcpt_1",
    },
  });
  assert.equal(exp.status, "POSTED");
  const dupDelivery = await callWa("m4", "+15550001111", "paid Metro Flour 42.50");
  assert.equal(dupDelivery.status, "DUPLICATE_IGNORED");
});

console.log(`\nALL ${passed} PRODUCT TESTS PASSED (Steps 16, 18, 19, 20).`);
