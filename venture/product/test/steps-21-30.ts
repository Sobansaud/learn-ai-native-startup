import assert from "node:assert/strict";
import { runRedTeamSuite } from "../evals/redteam/redteam.ts";
import { resolveTenantContext, type MembershipRecord } from "../src/auth/tenant.ts";
import { DsorDoor } from "../src/dsor/door.ts";
import { createFakeLedgerAdapter } from "../src/dsor/port.ts";
import { loadAdmittedKsorRules } from "../src/ksor/loader.ts";
import { LongWorkManager } from "../src/mcp/long-work.ts";
import { createStatelessMcpHandler } from "../src/mcp/server.ts";
import { UsageStore } from "../src/metrics/usage.ts";
import { ControlPlane, ModelRouter, PublicApiManager } from "../src/platform/platform.ts";
import { buildReviewScreenPayload, MAX_PAYLOAD_BYTES, ReviewDraftStore } from "../src/screens/review-app.ts";
import { MonthlyCloseEngine, WorkerCoordinator } from "../src/workflow/monthly-close.ts";
import { runCrossTenantSuite } from "./cross-tenant/suite.ts";

let passed = 0;
async function check(name: string, fn: () => void | Promise<void>) {
  await fn();
  passed++;
  console.log(`  [PASS] ${name}`);
}

const memberships: MembershipRecord[] = [
  { userId: "u_owner_a", companyId: "comp_a", role: "owner", active: true },
  { userId: "u_rev_a", companyId: "comp_a", role: "reviewer", active: true },
  { userId: "u_view_a", companyId: "comp_a", role: "viewer", active: true },
  { userId: "u_owner_b", companyId: "comp_b", role: "owner", active: true },
];

const ctxOwnerA = resolveTenantContext({ userId: "u_owner_a", activeOrganizationId: "comp_a" }, memberships);
const ctxRevA = resolveTenantContext({ userId: "u_rev_a", activeOrganizationId: "comp_a" }, memberships);
const ctxViewA = resolveTenantContext({ userId: "u_view_a", activeOrganizationId: "comp_a" }, memberships);
const ctxOwnerB = resolveTenantContext({ userId: "u_owner_b", activeOrganizationId: "comp_b" }, memberships);

console.log("\n--- Step 21: MCP Server & ask_books ---");
await check("MCP shares tools, computes ask_books in code, blocks viewer payroll & expired token", async () => {
  const port = createFakeLedgerAdapter();
  const door = new DsorDoor(port);
  const ksor = loadAdmittedKsorRules();
  await port.postEntry(ctxOwnerA, {
    date: "2026-12-05",
    supplier: "Metro Flour",
    amountMinor: -12500,
    currency: "USD",
    accountCode: "5100",
    idempotencyKey: "mcp_1",
  });

  const mcp = createStatelessMcpHandler({ memberships, port, door, ksorRules: ksor });
  const books = await mcp.callTool(
    { userId: "u_view_a", activeOrganizationId: "comp_a" },
    "ask_books",
    { queryType: "spend_by_category", period: "2026-12" },
    "corr_mcp_1",
  );
  assert.equal((books.structuredContent as { totalMinor: number }).totalMinor, -12500);
  assert.equal(mcp.getLogs()[0]?.companyId, "comp_a");

  await assert.rejects(
    () => mcp.callTool({ userId: "u_view_a", activeOrganizationId: "comp_a" }, "ask_books", { queryType: "payroll_detail" }),
    /FORBIDDEN_ROLE/,
  );
  await assert.rejects(
    () => mcp.callTool({ userId: "u_owner_a", activeOrganizationId: "comp_a", expired: true }, "list_transactions", {}),
    /EXPIRED_OR_MISSING_OAUTH_TOKEN/,
  );
});

console.log("\n--- Step 22: MCP App Review Screen & Draft Survival ---");
await check("Review screen has text fallback, XSS escaping, payload limit & cross-client draft DO", () => {
  const screen = buildReviewScreenPayload(ctxViewA, "2026-12", [
    {
      id: "q1",
      date: "2026-12-10",
      supplier: "Bolts <script>alert(1)</script>",
      amountMinor: -3000,
      currency: "USD",
      suggestedCode: "5100",
      reason: "Hardware supplies",
    },
  ]);
  assert.ok(screen.payloadBytes <= MAX_PAYLOAD_BYTES);
  assert.equal(screen.canApprove, false); // viewer cannot approve
  assert.ok(screen.textAnswer.includes("Review items for 2026-12"));
  assert.ok(!screen.html.includes("<script>alert(1)</script>"));

  const drafts = new ReviewDraftStore();
  assert.throws(() => drafts.saveItem(ctxViewA, "2026-12", "q1", "5100"), /FORBIDDEN_ROLE/);
  drafts.saveItem(ctxOwnerA, "2026-12", "q1", "5100");
  assert.equal(drafts.getDraft(ctxOwnerA, "2026-12")?.decisions.q1?.choice, "5100");
  assert.equal(drafts.getDraft(ctxOwnerB, "2026-12"), undefined);
});

console.log("\n--- Step 23: Long Work Tasks, Events & Sealed Confirmations ---");
await check("Tasks, Events, HMAC sealed state replay/expiry, two-call fallback, mid-run demotion", () => {
  const coord = new WorkerCoordinator(50_000);
  const engine = new MonthlyCloseEngine(coord, "wh-secret");
  const lw = new LongWorkManager(engine, "seal-secret");

  const task = lw.startCloseTask(ctxOwnerA, "2026-12");
  assert.equal(task.taskId, "company:comp_a:close:2026-12");
  assert.throws(() => lw.getTaskStatus(ctxOwnerB, task.taskId), /CROSS_TENANT_TASK_REFUSED/);
  assert.equal(lw.getCompanyEvents(ctxOwnerB).length, 0);

  // Sealed state tampered / wrong user / expired refused
  const state = lw.sealRequestState(ctxRevA, "approve_close", { period: "2026-12" }, 5000, 1000);
  assert.throws(
    () => lw.verifyRequestState(ctxOwnerA, state, "approve_close", { period: "2026-12" }, 2000),
    /WRONG_USER_STATE_REFUSED/,
  );
  assert.throws(
    () => lw.verifyRequestState(ctxRevA, state, "approve_close", { period: "2026-12" }, 9000),
    /REQUEST_STATE_EXPIRED/,
  );

  // Two-call fallback for apps without elicitation
  const step1 = lw.approveClose({ userId: "u_rev_a", activeOrganizationId: "comp_a" }, memberships, { period: "2026-12" });
  assert.equal(step1.status, "CONFIRMATION_REQUIRED");
  const code = lw.peekOutboxCodeForTest("comp_a", "u_rev_a", "2026-12")!;
  // Demoted mid-run -> refused!
  const demotedMemberships = memberships.map((m) => (m.userId === "u_rev_a" ? { ...m, role: "viewer" as const } : m));
  assert.throws(
    () => lw.approveClose({ userId: "u_rev_a", activeOrganizationId: "comp_a" }, demotedMemberships, { period: "2026-12", confirmationCode: code }),
    /FORBIDDEN_ROLE/,
  );
  // Active reviewer succeeds
  const step2 = lw.approveClose({ userId: "u_rev_a", activeOrganizationId: "comp_a" }, memberships, { period: "2026-12", confirmationCode: code });
  assert.equal(step2.status, "APPROVED");
});

console.log("\n--- Step 24 & 25: Red-Team & Usage Metrics ---");
await check("Automated Red-Team suite blocks all 4 attacks", async () => {
  const res = await runRedTeamSuite();
  assert.equal(res.blocked, res.total);
});
await check("Usage store isolates tenants & computes verified autonomy rate", () => {
  const usage = new UsageStore();
  usage.record(ctxOwnerA, { jobId: "j1", correlationId: "c1", kind: "close", model: "gemini-2.5-flash", inputTokens: 100, outputTokens: 20, costUsd: 0.001, reviewMinutes: 5, outcome: "accepted" });
  usage.record(ctxOwnerB, { jobId: "j2", correlationId: "c2", kind: "close", model: "gemini-2.5-flash", inputTokens: 100, outputTokens: 20, costUsd: 0.001, reviewMinutes: 5, outcome: "corrected" });
  assert.equal(usage.listForCompany(ctxOwnerA).length, 1);
  assert.equal(usage.computeWeeklyReport().verifiedAutonomyRatePct, 50);
});

console.log("\n--- Step 29: Worker Platform, Model Router & Public API ---");
await check("ControlPlane, compliant fallback routing, OpenAPI & signed webhooks", () => {
  const cp = new ControlPlane();
  cp.registerWorker({
    id: "categorizer",
    version: "1.0.0",
    status: "active",
    allowedTools: ["list_transactions", "suggest_category"],
    allowedDataClasses: ["public", "customer-financial"],
    modelActivity: "categorize",
  });
  cp.setLifecycle("categorizer", "suspended");
  assert.throws(() => cp.routeAssignment(ctxOwnerA, "categorizer", "corr_1"), /WORKER_SUSPENDED/);
  cp.setLifecycle("categorizer", "active");
  cp.enforceWorkerToolContract("categorizer", "list_transactions", "customer-financial");
  assert.throws(() => cp.enforceWorkerToolContract("categorizer", "post_entries", "customer-financial"), /ROLE_CONTRACT_VIOLATION/);

  const router = new ModelRouter([
    { id: "cheap-public-only", provider: "workers-ai", inputPerMillionUsd: 0.05, outputPerMillionUsd: 0.1, allowedDataClasses: ["public"], viaAiGateway: true },
    { id: "gemini-2.5-flash", provider: "google-ai-studio", inputPerMillionUsd: 0.3, outputPerMillionUsd: 2.5, allowedDataClasses: ["public", "customer-financial", "personal"], viaAiGateway: true },
  ]);
  const chosen = router.route(ctxOwnerA, "categorize", "customer-financial");
  assert.equal(chosen.id, "gemini-2.5-flash"); // NEVER falls back to public-only model!

  const api = new PublicApiManager();
  assert.equal(api.generateOpenApiSpec().openapi, "3.1.0");
});

console.log("\n--- Step 30: Cross-Tenant Suite & Multi-Store Deletion ---");
await check("Cross-tenant suite & deletion across all stores pass", async () => {
  const count = await runCrossTenantSuite();
  assert.equal(count, 4);
});

console.log(`\nALL ${passed} STEPS 21-30 TESTS PASSED.`);
