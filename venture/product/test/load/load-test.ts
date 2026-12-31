import { createFakeLedgerAdapter } from "../../src/dsor/port.ts";
import { DsorDoor } from "../../src/dsor/door.ts";
import { CorrelationTracer } from "../../src/observability/otel.ts";
import { MonthlyCloseEngine, WorkerCoordinator } from "../../src/workflow/monthly-close.ts";

/**
 * Step 35: 10x Pilot Volume Load Test (with burst Month-End Close on WD1).
 * Simulates 50 synthetic companies (10x of 5-shop pilot) starting MonthlyClose simultaneously
 * plus 500 expense posts with strict tenant isolation & budget cap enforcement.
 */
export async function runLoadTest10x() {
  const companies = 50; // 10x 5-shop pilot
  const port = createFakeLedgerAdapter();
  const door = new DsorDoor(port);
  const coordinator = new WorkerCoordinator(10_000); // $100 budget cap
  const workflow = new MonthlyCloseEngine(coordinator, "load-secret");
  const tracer = new CorrelationTracer();

  const startMs = Date.now();
  let closesStarted = 0;
  let expensesPosted = 0;
  let crossTenantLeaks = 0;

  await Promise.all(
    Array.from({ length: companies }, async (_, idx) => {
      const companyId = `load_co_${idx + 1}`;
      const ctx = {
        userId: `owner_${idx + 1}`,
        companyId,
        role: "owner" as const,
        verifiedAt: new Date().toISOString(),
      };
      const corr = `corr_${companyId}_close`;

      const closeRes = workflow.startMonthlyClose(ctx, "2026-12");
      if (closeRes.instance.status === "waiting_review") closesStarted++;
      tracer.recordSpan(corr, "workflow", "MonthlyClose.start", companyId, 12);

      for (let j = 0; j < 10; j++) {
        const res = await door.postEntry(ctx, {
          supplier: `Synthetic Vendor ${j + 1}`,
          date: "2026-12-15",
          amountMinor: -2500,
          currency: "USD",
          accountCode: "5100",
          idempotencyKey: `load_${companyId}_${j}`,
        });
        if (res.status === "POSTED") expensesPosted++;
      }
      tracer.recordSpan(corr, "worker", "DsorDoor.batchPost", companyId, 18);

      const entries = await port.listEntries(ctx);
      if (entries.some((e) => e.companyId !== companyId)) crossTenantLeaks++;
    }),
  );

  const elapsedMs = Date.now() - startMs;
  return {
    companies,
    closesStarted,
    expensesPosted,
    crossTenantLeaks,
    elapsedMs,
    traceCount: tracer.getAllSpans().length,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runLoadTest10x().then((r) => console.log("10x Load Test Result:", r));
}
