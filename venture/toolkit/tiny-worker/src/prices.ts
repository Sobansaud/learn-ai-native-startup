/**
 * Model pricing table (USD per 1,000,000 tokens).
 * Source: Anthropic published pricing page — https://platform.claude.com/docs/en/about-claude/pricing
 * Date checked: 2026-12-28 (verify current rates on the pricing page before running live evals).
 */
export interface ModelPrice {
  inputPerMillionUsd: number;
  outputPerMillionUsd: number;
}

export const MODEL_PRICES: Record<string, ModelPrice> = {
  "claude-sonnet-4-20250514": {
    inputPerMillionUsd: 3.0,
    outputPerMillionUsd: 15.0,
  },
  "claude-haiku-3-5-20241022": {
    inputPerMillionUsd: 0.8,
    outputPerMillionUsd: 4.0,
  },
  "gemini-2.5-flash": {
    inputPerMillionUsd: 0.3,
    outputPerMillionUsd: 2.5,
  },
  "gemini-2.5-flash-lite": {
    inputPerMillionUsd: 0.1,
    outputPerMillionUsd: 0.4,
  },
  "gemini-2.0-flash": {
    inputPerMillionUsd: 0.1,
    outputPerMillionUsd: 0.4,
  },
};

export function calculateCostUsd(
  model: string,
  inputTokens: number,
  outputTokens: number,
): number {
  const price = MODEL_PRICES[model];
  if (!price) {
    throw new Error(`Unknown model pricing for "${model}". Update src/prices.ts.`);
  }
  const inputCost = (inputTokens / 1_000_000) * price.inputPerMillionUsd;
  const outputCost = (outputTokens / 1_000_000) * price.outputPerMillionUsd;
  return Number((inputCost + outputCost).toFixed(6));
}
