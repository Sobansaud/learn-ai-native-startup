export type Provenance = "measured" | "quoted" | "guessed";

export interface LabeledNumber {
  value: number;
  label: Provenance;
  note: string;
}

export interface ModelPrice {
  inputPerMillionUsd: number;
  outputPerMillionUsd: number;
  dateChecked: string;
  source: string;
}

export const MODEL_PRICES: Record<string, ModelPrice> = {
  "gemini-2.5-flash": {
    inputPerMillionUsd: 0.3,
    outputPerMillionUsd: 2.5,
    dateChecked: "2026-12-28",
    source: "Google Gemini published API pricing (Step 06)",
  },
  "claude-sonnet-4-20250514": {
    inputPerMillionUsd: 3.0,
    outputPerMillionUsd: 15.0,
    dateChecked: "2026-12-28",
    source: "Anthropic published pricing (Step 02)",
  },
};

export interface WorkPart {
  name: string;
  itemsPerJob: LabeledNumber;
  inputTokensPerItem: LabeledNumber;
  outputTokensPerItem: LabeledNumber;
  model: keyof typeof MODEL_PRICES | "deterministic-code";
}

export interface CostModelInputs {
  monthlyPriceUsd: LabeledNumber;
  parts: WorkPart[];
  runtimeUsdPerJob: LabeledNumber;
  reviewMinutesPerJob: LabeledNumber;
  reviewerHourlyRateUsd: LabeledNumber;
}

export interface CostBreakdown {
  modelCostUsd: number;
  runtimeCostUsd: number;
  reviewCostUsd: number;
  totalCostUsd: number;
  revenueUsd: number;
  contributionUsd: number;
  marginPct: number;
  byPart: Array<{ name: string; model: string; costUsd: number }>;
}

const round6 = (n: number) => Number(n.toFixed(6));

export const DEFAULT_LEDGER_DESK_INPUTS: CostModelInputs = {
  monthlyPriceUsd: {
    value: 350,
    label: "guessed",
    note: "Initial hypothesis pending Step 12 interview quotes (target range $300–$800/mo competitor spend).",
  },
  parts: [
    {
      name: "categorize_transactions",
      itemsPerJob: { value: 300, label: "guessed", note: "Typical 1–3 shop monthly bank lines (150–600)." },
      // Average measured from Step 02 trace.json (364 in / 50 out) & Step 06 eval
      inputTokensPerItem: { value: 364, label: "measured", note: "Measured in Step 02/06 Gemini trace.json." },
      outputTokensPerItem: { value: 50, label: "measured", note: "Measured in Step 02/06 Gemini trace.json." },
      model: "gemini-2.5-flash",
    },
    {
      name: "match_bank_lines",
      itemsPerJob: { value: 300, label: "guessed", note: "Runs deterministically via Step 03 matchBankLine." },
      inputTokensPerItem: { value: 0, label: "measured", note: "Pure TypeScript code — zero tokens." },
      outputTokensPerItem: { value: 0, label: "measured", note: "Pure TypeScript code — zero tokens." },
      model: "deterministic-code",
    },
    {
      name: "chase_exceptions",
      itemsPerJob: { value: 25, label: "guessed", note: "Unclear receipts / missing memos per month." },
      inputTokensPerItem: { value: 600, label: "guessed", note: "Estimated prompt + exception context." },
      outputTokensPerItem: { value: 150, label: "guessed", note: "Estimated plain-English question." },
      model: "gemini-2.5-flash",
    },
    {
      name: "monthly_close_report",
      itemsPerJob: { value: 1, label: "measured", note: "One monthly close summary per shop." },
      inputTokensPerItem: { value: 4000, label: "guessed", note: "Aggregated P&L, balance sheet, and exception list." },
      outputTokensPerItem: { value: 800, label: "guessed", note: "One-page plain-English owner summary." },
      model: "gemini-2.5-flash",
    },
  ],
  runtimeUsdPerJob: {
    value: 2.0,
    label: "guessed",
    note: "Estimated Cloudflare Workers + Durable Objects + Neon serverless share per active shop-month.",
  },
  reviewMinutesPerJob: {
    value: 60,
    label: "guessed",
    note: "Estimated qualified accountant review minutes per closed shop-month (biggest sensitivity line).",
  },
  reviewerHourlyRateUsd: {
    value: 50,
    label: "guessed",
    note: "Estimated contractor accountant hourly rate (verify in Step 12/13).",
  },
};

export function computeMonthlyCost(inputs: CostModelInputs): CostBreakdown {
  const byPart = inputs.parts.map((part) => {
    if (part.model === "deterministic-code") {
      return { name: part.name, model: part.model, costUsd: 0 };
    }
    const price = MODEL_PRICES[part.model];
    const totalIn = part.itemsPerJob.value * part.inputTokensPerItem.value;
    const totalOut = part.itemsPerJob.value * part.outputTokensPerItem.value;
    const cost =
      (totalIn / 1_000_000) * price.inputPerMillionUsd +
      (totalOut / 1_000_000) * price.outputPerMillionUsd;
    return { name: part.name, model: part.model, costUsd: round6(cost) };
  });

  const modelCostUsd = round6(byPart.reduce((sum, p) => sum + p.costUsd, 0));
  const runtimeCostUsd = round6(inputs.runtimeUsdPerJob.value);
  const reviewCostUsd = round6((inputs.reviewMinutesPerJob.value / 60) * inputs.reviewerHourlyRateUsd.value);
  const totalCostUsd = round6(modelCostUsd + runtimeCostUsd + reviewCostUsd);
  const revenueUsd = round6(inputs.monthlyPriceUsd.value);
  const contributionUsd = round6(revenueUsd - totalCostUsd);
  const marginPct = revenueUsd > 0 ? round6((contributionUsd / revenueUsd) * 100) : 0;

  return {
    modelCostUsd,
    runtimeCostUsd,
    reviewCostUsd,
    totalCostUsd,
    revenueUsd,
    contributionUsd,
    marginPct,
    byPart,
  };
}

export interface SensitivityRow {
  driver: string;
  baseValue: number;
  halfContributionUsd: number;
  baseContributionUsd: number;
  doubleContributionUsd: number;
  swingUsd: number;
}

export function runSensitivity(inputs: CostModelInputs): SensitivityRow[] {
  const base = computeMonthlyCost(inputs).contributionUsd;

  const evalWith = (mutate: (clone: CostModelInputs) => void) => {
    const clone: CostModelInputs = structuredClone(inputs);
    mutate(clone);
    return computeMonthlyCost(clone).contributionUsd;
  };

  const rows: SensitivityRow[] = [
    {
      driver: "reviewMinutesPerJob",
      baseValue: inputs.reviewMinutesPerJob.value,
      halfContributionUsd: evalWith((c) => (c.reviewMinutesPerJob.value *= 0.5)),
      baseContributionUsd: base,
      doubleContributionUsd: evalWith((c) => (c.reviewMinutesPerJob.value *= 2)),
      swingUsd: 0,
    },
    {
      driver: "reviewerHourlyRateUsd",
      baseValue: inputs.reviewerHourlyRateUsd.value,
      halfContributionUsd: evalWith((c) => (c.reviewerHourlyRateUsd.value *= 0.5)),
      baseContributionUsd: base,
      doubleContributionUsd: evalWith((c) => (c.reviewerHourlyRateUsd.value *= 2)),
      swingUsd: 0,
    },
    {
      driver: "categorize_transactions.itemsPerJob",
      baseValue: inputs.parts[0]!.itemsPerJob.value,
      halfContributionUsd: evalWith((c) => (c.parts[0]!.itemsPerJob.value *= 0.5)),
      baseContributionUsd: base,
      doubleContributionUsd: evalWith((c) => (c.parts[0]!.itemsPerJob.value *= 2)),
      swingUsd: 0,
    },
    {
      driver: "runtimeUsdPerJob",
      baseValue: inputs.runtimeUsdPerJob.value,
      halfContributionUsd: evalWith((c) => (c.runtimeUsdPerJob.value *= 0.5)),
      baseContributionUsd: base,
      doubleContributionUsd: evalWith((c) => (c.runtimeUsdPerJob.value *= 2)),
      swingUsd: 0,
    },
  ];

  return rows
    .map((r) => ({ ...r, swingUsd: round6(Math.abs(r.halfContributionUsd - r.doubleContributionUsd)) }))
    .sort((a, b) => b.swingUsd - a.swingUsd);
}
