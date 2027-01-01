/**
 * Step 49: 12-Month Financial Model, Scenarios, Break-Even, Runway & 3-Round Cap Table Dilution.
 */
export interface ScenarioParams {
  name: "slow" | "expected" | "fast";
  startingCashCents: number;
  startingCustomers: number;
  monthlyNewCustomers: number;
  monthlyChurnRate: number;
  arpuCents: number; // 14900
  directCostPerCustomerCents: number; // 2475 (model + runtime + review)
  fixedCostMonthlyCents: number; // 200000 ($2,000/mo founder + infra + expert retainer)
}

export interface MonthlyProjection {
  month: number;
  customers: number;
  revenueCents: number;
  contributionICents: number;
  netCashFlowCents: number;
  endingCashCents: number;
}

export function runFinancialScenario(p: ScenarioParams): {
  scenario: string;
  breakEvenCustomers: number;
  runwayMonths: number | "profitable_throughout";
  months: MonthlyProjection[];
} {
  const contribPerCustomer = p.arpuCents - p.directCostPerCustomerCents;
  const breakEvenCustomers = Math.ceil(p.fixedCostMonthlyCents / contribPerCustomer);

  let cash = p.startingCashCents;
  let customers = p.startingCustomers;
  let runwayMonths: number | "profitable_throughout" = "profitable_throughout";
  const months: MonthlyProjection[] = [];

  for (let m = 1; m <= 12; m++) {
    customers = Math.max(0, Math.round(customers * (1 - p.monthlyChurnRate) + p.monthlyNewCustomers));
    const revenueCents = customers * p.arpuCents;
    const contributionICents = customers * contribPerCustomer;
    const netCashFlowCents = contributionICents - p.fixedCostMonthlyCents;
    cash += netCashFlowCents;
    if (cash <= 0 && runwayMonths === "profitable_throughout") {
      runwayMonths = m;
    }
    months.push({
      month: m,
      customers,
      revenueCents,
      contributionICents,
      netCashFlowCents,
      endingCashCents: cash,
    });
  }

  return { scenario: p.name, breakEvenCustomers, runwayMonths, months };
}

export interface CapTableRound {
  roundName: string;
  preMoneyCents: number;
  raisedCents: number;
  optionPoolPercent: number;
}

export function computeCapTableDilution(
  initialFounderShares: number,
  rounds: CapTableRound[],
): Array<{ roundName: string; founderOwnershipPercent: number; postMoneyCents: number }> {
  let founderPct = 100;
  const out: Array<{ roundName: string; founderOwnershipPercent: number; postMoneyCents: number }> = [];

  for (const r of rounds) {
    const postMoneyCents = r.preMoneyCents + r.raisedCents;
    const investorShare = r.raisedCents / postMoneyCents;
    const retentionFactor = 1 - investorShare - r.optionPoolPercent / 100;
    founderPct = Number((founderPct * retentionFactor).toFixed(2));
    out.push({
      roundName: r.roundName,
      founderOwnershipPercent: founderPct,
      postMoneyCents,
    });
  }
  void initialFounderShares;
  return out;
}
