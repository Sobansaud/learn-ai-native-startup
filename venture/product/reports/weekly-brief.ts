/**
 * Step 42: Weekly Founder Metrics Brief (Cron Trigger target).
 * Aggregates across tenant usage rows without exposing customer names.
 */
import { computeContributionStatement, type CustomerUsageRow } from "./contribution.ts";

export interface WeeklyBrief {
  generatedAt: string;
  activeShops: number;
  closesOnTimePercent: number;
  totalRevenueCents: number;
  avgContributionIICents: number;
  alerts: string[];
}

export function buildWeeklyBrief(
  usageRows: CustomerUsageRow[],
  closesOnTimePercent: number,
): WeeklyBrief {
  const statements = computeContributionStatement(usageRows);
  const totalRevenueCents = statements.reduce((s, r) => s + r.revenueCents, 0);
  const totalContribII = statements.reduce((s, r) => s + r.contributionIICents, 0);
  const avgContributionIICents =
    statements.length === 0 ? 0 : Math.round(totalContribII / statements.length);

  const alerts: string[] = [];
  if (closesOnTimePercent < 99) alerts.push(`SLO_WARNING: closesOnTime ${closesOnTimePercent}% < 99%`);
  if (avgContributionIICents < 0) alerts.push("MARGIN_ALERT: negative average Contribution II");

  return {
    generatedAt: new Date().toISOString(),
    activeShops: statements.length,
    closesOnTimePercent,
    totalRevenueCents,
    avgContributionIICents,
    alerts,
  };
}
