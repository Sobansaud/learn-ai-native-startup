import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

interface EvalRow {
  provider?: { label?: string; id?: string };
  vars?: { id?: string; bank_line?: string; expected?: string; held_out?: boolean };
  response?: { output?: string; cost?: number };
  success?: boolean;
  error?: string;
}

interface PromptfooJson {
  results?: {
    results?: EvalRow[];
  };
}

/**
 * Turns Promptfoo's JSON output (`eval-results.json`) into `eval-report.md`,
 * reporting open vs. held-out scores separately and cost per case / per job.
 */
function main() {
  const inputPath = resolve("eval-results.json");
  if (!existsSync(inputPath)) {
    console.error("Missing eval-results.json. Run `npx promptfoo eval --output eval-results.json` first.");
    process.exit(1);
  }

  const raw = JSON.parse(readFileSync(inputPath, "utf8")) as PromptfooJson;
  const rows = raw.results?.results ?? [];

  const byModel = new Map<
    string,
    { openPass: number; openTotal: number; heldPass: number; heldTotal: number; cost: number; failures: EvalRow[] }
  >();

  for (const row of rows) {
    const model = row.provider?.label ?? row.provider?.id ?? "unknown";
    const stats = byModel.get(model) ?? {
      openPass: 0,
      openTotal: 0,
      heldPass: 0,
      heldTotal: 0,
      cost: 0,
      failures: [],
    };

    const isHeldOut = Boolean(row.vars?.held_out);
    if (isHeldOut) {
      stats.heldTotal++;
      if (row.success) stats.heldPass++;
    } else {
      stats.openTotal++;
      if (row.success) stats.openPass++;
    }
    stats.cost += row.response?.cost ?? 0;
    if (!row.success) {
      stats.failures.push(row);
    }
    byModel.set(model, stats);
  }

  const lines: string[] = [
    "# Eval Report — Ledger Desk `tiny-worker`",
    "",
    "| Model | Open Score | Held-Out Score | Total Cost (USD) | Avg Cost / Case |",
    "| --- | --- | --- | --- | --- |",
  ];

  for (const [model, s] of byModel.entries()) {
    const total = s.openTotal + s.heldTotal;
    const avg = total > 0 ? s.cost / total : 0;
    lines.push(
      `| ${model} | ${s.openPass}/${s.openTotal} | ${s.heldPass}/${s.heldTotal} | $${s.cost.toFixed(6)} | $${avg.toFixed(6)} |`,
    );
  }

  lines.push("", "## Failures", "");
  for (const [model, s] of byModel.entries()) {
    lines.push(`### ${model}`);
    if (s.failures.length === 0) {
      lines.push("- None.");
    } else {
      for (const f of s.failures) {
        lines.push(
          `- **${f.vars?.id ?? "?"}** (${f.vars?.held_out ? "held-out" : "open"}): \`${f.vars?.bank_line ?? ""}\` — expected \`${f.vars?.expected ?? ""}\`, got \`${(f.response?.output ?? f.error ?? "").replace(/\s+/g, " ").slice(0, 120)}\``,
        );
      }
    }
    lines.push("");
  }

  const outPath = resolve("eval-report.md");
  writeFileSync(outPath, lines.join("\n"), "utf8");
  console.log(`Report written to ${outPath}`);
}

main();
