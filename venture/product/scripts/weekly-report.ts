import { UsageStore } from "../src/metrics/usage.ts";

/**
 * Step 25: Weekly report runner on 50 synthetic jobs (baseline only — NOT real pilot data).
 */
function main() {
  const store = new UsageStore();
  for (let i = 1; i <= 50; i++) {
    const companyId = i <= 25 ? "synth_shop_1" : "synth_shop_2";
    store.record(
      { userId: "sys", companyId, role: "owner", verifiedAt: "2026-12-30T00:00:00Z" },
      {
        jobId: `job_${i}`,
        correlationId: `corr_${i}`,
        kind: i % 5 === 0 ? "monthly_close" : "categorize_line",
        model: "gemini-2.5-flash",
        inputTokens: 364,
        outputTokens: 50,
        costUsd: 0.000234,
        reviewMinutes: i % 5 === 0 ? 15 : 1,
        outcome: i % 6 === 0 ? "corrected" : "accepted",
      },
    );
  }
  console.log("Synthetic Baseline Weekly Report (50 jobs):", store.computeWeeklyReport());
}

main();
