import { calculateCostUsd } from "./prices.ts";
import { lookupCategories } from "./tools.ts";
import type { Message, ModelClient, TraceEntry, WorkerResult } from "./types.ts";

export interface WorkerOptions {
  /** Maximum model turns allowed per run. Default: 5. */
  maxTurns?: number;
  /** Maximum spend (USD) allowed per run. Default: $0.05 (5 cents). */
  maxCostUsd?: number;
}

const DEFAULT_MAX_TURNS = 5;
const DEFAULT_MAX_COST_USD = 0.05;

/**
 * Tiny AI Worker loop for Ledger Desk:
 * 1. Sends the task to the model.
 * 2. Logs tokens, cost, and duration to trace.
 * 3. If stop_reason === "tool_use", runs the requested tool and feeds results back.
 * 4. Stops on model answer ("end_turn"), turn cap ("turn_cap"), or dollar cap ("cost_cap").
 */
export async function runTinyWorker(
  task: string,
  client: ModelClient,
  options: WorkerOptions = {},
): Promise<WorkerResult> {
  const maxTurns = options.maxTurns ?? DEFAULT_MAX_TURNS;
  const maxCostUsd = options.maxCostUsd ?? DEFAULT_MAX_COST_USD;

  const messages: Message[] = [{ role: "user", content: task }];
  const trace: TraceEntry[] = [];

  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  let totalCostUsd = 0;

  for (let turn = 1; turn <= maxTurns; turn++) {
    // Guardrail: never start a new call once cost cap is already reached or exceeded.
    if (totalCostUsd >= maxCostUsd) {
      return {
        answer: `Stopped: cost cap reached ($${totalCostUsd.toFixed(6)} >= $${maxCostUsd.toFixed(2)}).`,
        stopReason: "cost_cap",
        turns: turn - 1,
        totalInputTokens,
        totalOutputTokens,
        totalCostUsd,
        trace,
      };
    }

    const startMs = Date.now();
    const response = await client.call(messages);
    const durationMs = Date.now() - startMs;

    const callCostUsd = calculateCostUsd(
      response.model,
      response.usage.input_tokens,
      response.usage.output_tokens,
    );

    totalInputTokens += response.usage.input_tokens;
    totalOutputTokens += response.usage.output_tokens;
    totalCostUsd = Number((totalCostUsd + callCostUsd).toFixed(6));

    const toolBlock = response.content.find((block) => block.type === "tool_use");

    trace.push({
      turn,
      model: response.model,
      input_tokens: response.usage.input_tokens,
      output_tokens: response.usage.output_tokens,
      cost_usd: callCostUsd,
      duration_ms: durationMs,
      stop_reason: response.stop_reason,
      tool_called: toolBlock && toolBlock.type === "tool_use" ? toolBlock.name : null,
      tool_input: toolBlock && toolBlock.type === "tool_use" ? toolBlock.input : null,
    });

    // Guardrail: check dollar cap immediately after receiving usage.
    if (totalCostUsd > maxCostUsd) {
      return {
        answer: `Stopped: cost cap exceeded ($${totalCostUsd.toFixed(6)} > $${maxCostUsd.toFixed(2)}).`,
        stopReason: "cost_cap",
        turns: turn,
        totalInputTokens,
        totalOutputTokens,
        totalCostUsd,
        trace,
      };
    }

    // Check stop_reason (NOT whether any text is present — the model may narrate before calling a tool).
    if (response.stop_reason === "tool_use" && toolBlock && toolBlock.type === "tool_use") {
      messages.push({ role: "assistant", content: response.content });

      let toolOutput: unknown;
      if (toolBlock.name === "lookupCategories") {
        toolOutput = lookupCategories(toolBlock.input);
      } else {
        toolOutput = { error: `Unknown tool: ${toolBlock.name}` };
      }

      messages.push({
        role: "user",
        content: [
          {
            type: "tool_result",
            tool_use_id: toolBlock.id,
            content: JSON.stringify(toolOutput),
          },
        ],
      });
      continue;
    }

    // Final answer reached (end_turn or max_tokens without tool request).
    const textParts = response.content
      .filter((b): b is { type: "text"; text: string } => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();

    return {
      answer: textParts,
      stopReason: "end_turn",
      turns: turn,
      totalInputTokens,
      totalOutputTokens,
      totalCostUsd,
      trace,
    };
  }

  return {
    answer: `Stopped: turn cap reached (${maxTurns} turns).`,
    stopReason: "turn_cap",
    turns: maxTurns,
    totalInputTokens,
    totalOutputTokens,
    totalCostUsd,
    trace,
  };
}
