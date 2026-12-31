import { computeContributionStatement, type CustomerUsageRow } from "./contribution.ts";

/**
 * Step 36: Sensitivity Runner on review minutes, model cost mix, and context length.
 */
export function runSensitivity(baseRow: CustomerUsageRow) {
  const scenarios = [
    { name: "Baseline (current)", row: baseRow },
    { name: "Review time -30% (better KSoR drafts)", row: { ...baseRow, reviewMinutes: Math.round(baseRow.reviewMinutes * 0.7) } },
    { name: "Review time +50% (noisy receipts)", row: { ...baseRow, reviewMinutes: Math.round(baseRow.reviewMinutes * 1.5) } },
    { name: "Model cost -50% (economy router)", row: { ...baseRow, modelCostCents: Math.round(baseRow.modelCostCents * 0.5) } },
    { name: "Context length 2x", row: { ...baseRow, modelCostCents: Math.round(baseRow.modelCostCents * 2) } },
  ];

  return scenarios.map((s) => {
    const [res] = computeContributionStatement([s.row]);
    return {
      scenario: s.name,
      contributionICents: res!.contributionICents,
      contributionIICents: res!.contributionIICents,
      marginIPercent: res!.marginIPercent,
    };
  });
}
