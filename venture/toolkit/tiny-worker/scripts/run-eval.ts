import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createGeminiClient } from "../src/run.ts";
import { runTinyWorker } from "../src/worker.ts";

interface GoldenCase {
  id: string;
  kind: string;
  held_out: boolean;
  bank_line: string;
  expected: string;
  notes?: string;
}

const MODELS = ["gemini-2.5-flash", "gemini-2.5-flash-lite"] as const;

/**
 * Zero-dependency live eval runner for Step 06 (avoids broken/huge npx promptfoo cache).
 * Runs every case in golden/cases.jsonl through both Gemini models using runTinyWorker,
 * checks exact expected code / NEEDS_REVIEW in code first, and writes eval-results.json
 * in the exact shape scripts/generate-report.ts consumes.
 */
async function main() {
  const casesPath = resolve("golden/cases.jsonl");
  const lines = readFileSync(casesPath, "utf8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const cases = lines.map((l) => JSON.parse(l) as GoldenCase);

  const results: Array<{
    provider: { label: string; id: string };
    vars: GoldenCase;
    response: { output: string; cost: number };
    success: boolean;
    error?: string;
  }> = [];

  for (const model of MODELS) {
    console.log(`\nRunning ${cases.length} cases on ${model}...`);
    const client = createGeminiClient(model);

    for (const c of cases) {
      const prompt = `Suggest a category code and name from lookupCategories for the bank line '${c.bank_line}' and explain briefly why. If no receipt or mixed personal/business use requires review, reply NEEDS_REVIEW.`;
      try {
        const res = await runTinyWorker(prompt, client, { maxTurns: 5, maxCostUsd: 0.05 });
        const pass = res.answer.toUpperCase().includes(c.expected.toUpperCase());
        results.push({
          provider: { label: model, id: `tiny-worker:gemini:${model}` },
          vars: c,
          response: { output: res.answer, cost: res.totalCostUsd },
          success: pass,
        });
        console.log(`  [${pass ? "PASS" : "FAIL"}] ${c.id} (${c.held_out ? "held-out" : "open"}) expected=${c.expected} cost=$${res.totalCostUsd}`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        results.push({
          provider: { label: model, id: `tiny-worker:gemini:${model}` },
          vars: c,
          response: { output: "", cost: 0 },
          success: false,
          error: msg,
        });
        console.log(`  [ERR ] ${c.id}: ${msg.slice(0, 100)}`);
      }
      // Small delay to stay gentle on Gemini free-tier rate limits.
      await new Promise((r) => setTimeout(r, 1500));
    }
  }

  const outPath = resolve("eval-results.json");
  writeFileSync(outPath, JSON.stringify({ results: { results } }, null, 2), "utf8");
  console.log(`\nWrote ${results.length} eval rows to ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
