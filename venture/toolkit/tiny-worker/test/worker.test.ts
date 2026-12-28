
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { calculateCostUsd } from "../src/prices.ts";
import type { ModelClient, ModelResponse } from "../src/types.ts";
import { runTinyWorker } from "../src/worker.ts";

function fixtureClient(responses: ModelResponse[]): ModelClient {
  let index = 0;
  return {
    async call(): Promise<ModelResponse> {
      const next = responses[index];
      if (!next) {
        throw new Error(`Fixture exhausted at call #${index + 1}`);
      }
      index++;
      return next;
    },
  };
}

describe("tiny-worker (offline recorded fixtures, no API key)", () => {
  it("calls lookupCategories once and stops on end_turn with accurate cost", async () => {
    const raw = JSON.parse(
      readFileSync(resolve(import.meta.dirname, "../fixtures/bakery-flour.json"), "utf8"),
    ) as { responses: ModelResponse[] };

    const result = await runTinyWorker(
      "Suggest a category for the bank line 'METRO FLOUR SUPPLY 4,250.00 DR' and say why.",
      fixtureClient(raw.responses),
      { maxTurns: 5, maxCostUsd: 0.05 },
    );

    expect(result.stopReason).toBe("end_turn");
    expect(result.turns).toBe(2);
    expect(result.trace[0]?.tool_called).toBe("lookupCategories");
    expect(result.trace[0]?.tool_input).toEqual({ query: "flour" });
    expect(result.trace[1]?.tool_called).toBeNull();
    expect(result.answer).toContain("5100");
    expect(result.totalInputTokens).toBe(1030);
    expect(result.totalOutputTokens).toBe(106);

    const expectedCost = Number(
      (
        calculateCostUsd("claude-sonnet-4-20250514", 420, 64) +
        calculateCostUsd("claude-sonnet-4-20250514", 610, 42)
      ).toFixed(6),
    );
    expect(result.totalCostUsd).toBe(expectedCost);
  });

  it("stops at the 5-turn cap when the model keeps requesting tools", async () => {
    const raw = JSON.parse(
      readFileSync(resolve(import.meta.dirname, "../fixtures/infinite-tool.json"), "utf8"),
    ) as { responses: ModelResponse[] };

    const result = await runTinyWorker("Loop forever", fixtureClient(raw.responses), {
      maxTurns: 5,
      maxCostUsd: 0.05,
    });

    expect(result.stopReason).toBe("turn_cap");
    expect(result.turns).toBe(5);
    expect(result.trace).toHaveLength(5);
    expect(result.answer).toContain("turn cap");
  });

  it("stops at the dollar cap when spend exceeds maxCostUsd", async () => {
    const expensiveClient = fixtureClient([
      {
        model: "claude-sonnet-4-20250514",
        stop_reason: "tool_use",
        content: [{ type: "tool_use", id: "e1", name: "lookupCategories", input: {} }],
        // 10,000 input ($0.03) + 2,000 output ($0.03) = $0.06 > $0.05
        usage: { input_tokens: 10_000, output_tokens: 2_000 },
      },
    ]);

    const result = await runTinyWorker("Expensive call", expensiveClient, {
      maxTurns: 5,
      maxCostUsd: 0.05,
    });

    expect(result.stopReason).toBe("cost_cap");
    expect(result.turns).toBe(1);
    expect(result.totalCostUsd).toBe(0.06);
  });
});
