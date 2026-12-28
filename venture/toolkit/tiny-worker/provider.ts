import { createAnthropicClient, createGeminiClient } from "./src/run.ts";
import { runTinyWorker } from "./src/worker.ts";

interface PromptfooProviderOptions {
  id?: string;
  config?: {
    provider?: "gemini" | "anthropic";
    model?: string;
  };
}

/**
 * Custom Promptfoo provider wrapping Ledger Desk's tiny-worker loop.
 * Defaults to Google Gemini (free tier) when provider is "gemini" or GEMINI_API_KEY is set.
 */
export default class TinyWorkerProvider {
  private readonly provider: "gemini" | "anthropic";
  private readonly model: string;

  constructor(options: PromptfooProviderOptions) {
    this.provider =
      options.config?.provider ?? (process.env.GEMINI_API_KEY ? "gemini" : "anthropic");
    this.model =
      options.config?.model ??
      (this.provider === "gemini" ? "gemini-2.5-flash" : "claude-sonnet-4-20250514");
  }

  id(): string {
    return `tiny-worker:${this.provider}:${this.model}`;
  }

  async callApi(prompt: string) {
    const client =
      this.provider === "gemini"
        ? createGeminiClient(this.model)
        : createAnthropicClient(this.model);

    const result = await runTinyWorker(prompt, client, {
      maxTurns: 5,
      maxCostUsd: 0.05,
    });

    return {
      output: result.answer,
      cost: result.totalCostUsd,
      tokenUsage: {
        prompt: result.totalInputTokens,
        completion: result.totalOutputTokens,
        total: result.totalInputTokens + result.totalOutputTokens,
      },
      metadata: {
        stopReason: result.stopReason,
        turns: result.turns,
      },
    };
  }
}
