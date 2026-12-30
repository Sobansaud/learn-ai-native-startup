import type { TenantContext } from "../auth/tenant.ts";

/**
 * Step 25: Usage & Verified Autonomy Rate tracking with one `correlationId` per job.
 */
export interface UsageRow {
  id: string;
  companyId: string;
  jobId: string;
  correlationId: string;
  kind: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  reviewMinutes: number;
  outcome: "accepted" | "corrected" | "rejected";
  createdAt: string;
}

export class UsageStore {
  private readonly rows: UsageRow[] = [];

  record(
    ctx: TenantContext,
    input: Omit<UsageRow, "id" | "companyId" | "createdAt">,
  ): UsageRow {
    const row: UsageRow = {
      ...input,
      id: `usg_${this.rows.length + 1}`,
      companyId: ctx.companyId,
      createdAt: new Date().toISOString(),
    };
    this.rows.push(row);
    return row;
  }

  listForCompany(ctx: TenantContext): ReadonlyArray<UsageRow> {
    return this.rows.filter((r) => r.companyId === ctx.companyId);
  }

  computeWeeklyReport(allRows: ReadonlyArray<UsageRow> = this.rows) {
    const companies = new Set(allRows.map((r) => r.companyId)).size;
    const totalJobs = allRows.length;
    const totalCostUsd = Number(allRows.reduce((s, r) => s + r.costUsd, 0).toFixed(6));
    const accepted = allRows.filter((r) => r.outcome === "accepted").length;
    const autonomyRatePct = totalJobs > 0 ? Number(((accepted / totalJobs) * 100).toFixed(2)) : 0;

    return {
      activeCompanies: companies,
      totalJobs,
      totalCostUsd,
      avgCostPerJobUsd: totalJobs > 0 ? Number((totalCostUsd / totalJobs).toFixed(6)) : 0,
      verifiedAutonomyRatePct: autonomyRatePct,
    };
  }
}
