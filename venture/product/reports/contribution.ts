/**
 * Step 36: Monthly Contribution Statement (Chapter 37 model: Contribution I & II).
 * Built strictly from usage rows; reconciles against provider bills within 5%.
 */
export interface CustomerUsageRow {
  companyId: string;
  workerId: string;
  revenueCents: number;
  modelCostCents: number;
  runtimeCents: number; // Workers + DO + Workflows + Step 31 Privacy Filter Container
  reviewMinutes: number;
  reviewerHourlyRateCents: number; // e.g. 3000 ($30/hr)
}

export interface ContributionStatementRow {
  companyId: string;
  workerId: string;
  revenueCents: number;
  modelCostCents: number;
  runtimeCents: number;
  reviewCostCents: number;
  contributionICents: number;
  platformOverheadCents: number;
  contributionIICents: number;
  marginIPercent: number;
}

export function computeContributionStatement(
  rows: CustomerUsageRow[],
  platformOverheadPerCustomerCents = 500, // $5.00/mo Neon + observability share
): ContributionStatementRow[] {
  return rows.map((r) => {
    const reviewCostCents = Math.round((r.reviewMinutes / 60) * r.reviewerHourlyRateCents);
    const directCost = r.modelCostCents + r.runtimeCents + reviewCostCents;
    const contributionICents = r.revenueCents - directCost;
    const contributionIICents = contributionICents - platformOverheadPerCustomerCents;
    const marginIPercent =
      r.revenueCents === 0 ? 0 : Number(((contributionICents / r.revenueCents) * 100).toFixed(1));
    return {
      companyId: r.companyId,
      workerId: r.workerId,
      revenueCents: r.revenueCents,
      modelCostCents: r.modelCostCents,
      runtimeCents: r.runtimeCents,
      reviewCostCents,
      contributionICents,
      platformOverheadCents: platformOverheadPerCustomerCents,
      contributionIICents,
      marginIPercent,
    };
  });
}

export function reconcileWithBills(
  rows: ContributionStatementRow[],
  actualProviderBillsCents: number,
): { statementInfraCents: number; actualBillsCents: number; diffPercent: number; within5Percent: boolean } {
  const statementInfraCents = rows.reduce((s, r) => s + r.modelCostCents + r.runtimeCents, 0);
  const diff = Math.abs(statementInfraCents - actualProviderBillsCents);
  const diffPercent =
    actualProviderBillsCents === 0 ? 0 : Number(((diff / actualProviderBillsCents) * 100).toFixed(2));
  return {
    statementInfraCents,
    actualBillsCents: actualProviderBillsCents,
    diffPercent,
    within5Percent: diffPercent <= 5,
  };
}
