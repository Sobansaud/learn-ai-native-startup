import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { LOOKUP_CATEGORIES_TOOL_DEF } from "./tools.ts";
import type { ContentBlock, Message, ModelClient, ModelResponse } from "./types.ts";
import { runTinyWorker } from "./worker.ts";

const SYSTEM_PROMPT =
  "You are Ledger Desk's bookkeeping worker for a small bakery. Always use lookupCategories before suggesting a category. Reply with the exact category code, name, and a short reason.";

/**
 * Live Anthropic Messages API client.
 * Requires ANTHROPIC_API_KEY in the environment (loaded from git-ignored .env).
 */
export function createAnthropicClient(model: string): ModelClient {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Missing ANTHROPIC_API_KEY. Copy .env.example to .env, add your key, and run with --env-file=.env.",
    );
  }

  return {
    async call(messages: Message[]): Promise<ModelResponse> {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model,
          max_tokens: 512,
          system: SYSTEM_PROMPT,
          tools: [LOOKUP_CATEGORIES_TOOL_DEF],
          messages,
        }),
      });

      if (!res.ok) {
        const body = await res.text();
        throw new Error(`Anthropic API error (${res.status}): ${body}`);
      }

      const data = (await res.json()) as ModelResponse;
      return {
        model: data.model ?? model,
        stop_reason: data.stop_reason,
        content: data.content,
        usage: data.usage,
      };
    },
  };
}

/**
 * Live Google Gemini API client (works on the free tier).
 * Requires GEMINI_API_KEY in the environment (loaded from git-ignored .env).
 * Never log or write the key to trace.json.
 */
export function createGeminiClient(model: string): ModelClient {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Missing GEMINI_API_KEY. Copy .env.example to .env, add your key, and run with --env-file=.env.",
    );
  }

  const thoughtSignatures = new Map<string, string>();

  return {
    async call(messages: Message[]): Promise<ModelResponse> {
      const contents = messages.map((msg) => {
        if (typeof msg.content === "string") {
          return {
            role: msg.role === "assistant" ? "model" : "user",
            parts: [{ text: msg.content }],
          };
        }
        const parts = msg.content.map((item) => {
          if (item.type === "text") {
            return { text: item.text };
          }
          if (item.type === "tool_use") {
            const sig = thoughtSignatures.get(item.id);
            return {
              functionCall: {
                name: item.name,
                args: item.input,
              },
              ...(sig ? { thoughtSignature: sig } : {}),
            };
          }
          return {
            functionResponse: {
              name: "lookupCategories",
              response: { result: JSON.parse(item.content) },
            },
          };
        });
        return {
          role: msg.role === "assistant" ? "model" : "user",
          parts,
        };
      });

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          tools: [
            {
              functionDeclarations: [
                {
                  name: LOOKUP_CATEGORIES_TOOL_DEF.name,
                  description: LOOKUP_CATEGORIES_TOOL_DEF.description,
                  parameters: {
                    type: "OBJECT",
                    properties: {
                      query: {
                        type: "STRING",
                        description: "Optional keyword to filter categories (e.g., 'flour', 'rent', 'personal').",
                      },
                    },
                  },
                },
              ],
            },
          ],
          contents,
        }),
      });

      if (!res.ok) {
        const body = await res.text();
        throw new Error(`Gemini API error (${res.status}): ${body}`);
      }

      const data = (await res.json()) as {
        candidates?: Array<{
          content?: {
            parts?: Array<{
              text?: string;
              thoughtSignature?: string;
              functionCall?: { name: string; args?: Record<string, unknown> };
            }>;
          };
        }>;
        usageMetadata?: {
          promptTokenCount?: number;
          candidatesTokenCount?: number;
        };
      };

      const parts = data.candidates?.[0]?.content?.parts ?? [];
      const content: ContentBlock[] = [];
      let hasToolUse = false;

      for (const part of parts) {
        if (part.text) {
          content.push({ type: "text", text: part.text });
        }
        if (part.functionCall) {
          hasToolUse = true;
          const callId = `gemini_call_${Date.now()}_${content.length}`;
          if (part.thoughtSignature) {
            thoughtSignatures.set(callId, part.thoughtSignature);
          }
          content.push({
            type: "tool_use",
            id: callId,
            name: part.functionCall.name,
            input: part.functionCall.args ?? {},
          });
        }
      }

      return {
        model,
        stop_reason: hasToolUse ? "tool_use" : "end_turn",
        content,
        usage: {
          input_tokens: data.usageMetadata?.promptTokenCount ?? 0,
          output_tokens: data.usageMetadata?.candidatesTokenCount ?? 0,
        },
      };
    },
  };
}

async function main() {
  const task =
    process.argv[2] ??
    "Suggest a category for the bank line 'METRO FLOUR SUPPLY 4,250.00 DR' and say why.";

  const useGemini = Boolean(process.env.GEMINI_API_KEY);
  const model = process.env.MODEL ?? (useGemini ? "gemini-2.5-flash" : "claude-sonnet-4-20250514");
  const client = useGemini ? createGeminiClient(model) : createAnthropicClient(model);

  const result = await runTinyWorker(task, client, { maxTurns: 5, maxCostUsd: 0.05 });

  const outPath = resolve("trace.json");
  writeFileSync(outPath, JSON.stringify(result, null, 2), "utf8");
  console.log(`Provider: ${useGemini ? "Gemini" : "Anthropic"} | Model: ${model}`);
  console.log(`Stop reason: ${result.stopReason} | Turns: ${result.turns} | Cost: $${result.totalCostUsd}`);
  console.log(`Answer:\n${result.answer}`);
  console.log(`Trace written to ${outPath}`);
}

const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (isDirectRun) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
