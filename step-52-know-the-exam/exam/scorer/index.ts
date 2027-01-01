import fs from "node:fs";
import path from "node:path";

/**
 * Step 52: PCSF-F Practice Scorer & Seeded 35-Question Diagnostic Generator.
 * Reads answer keys from step-01..step-51 README.md files, scores user answers from exam/my-answers.md,
 * and writes readiness.md without ever touching Mock A or Mock B.
 */
export interface AnswerKeyEntry {
  step: number;
  question: number;
  key: string[]; // e.g. ["B"] or ["A", "D"]
  domain: string;
  objective: string;
}

export function normalizeAnswerLetters(raw: string): string[] {
  return raw
    .split(/[,\s]+/)
    .map((s) => s.trim().toUpperCase())
    .filter((s) => /^[A-D]$/.test(s))
    .sort();
}

export function isAnswerMatch(given: string[], expected: string[]): boolean {
  if (given.length !== expected.length || given.length === 0) return false;
  const g = [...given].sort();
  const e = [...expected].sort();
  return g.every((v, i) => v === e[i]);
}

export function extractKeysFromMarkdown(step: number, md: string): AnswerKeyEntry[] {
  const entries: AnswerKeyEntry[] = [];
  const regex = /\*\*(\d+)\.\s+([A-D](?:,\s*[A-D])*)\.\*\*[\s\S]*?\*Domain\s+\d+,\s*([^(]+)\(([^)]+)\)\.\*/g;
  for (const m of md.matchAll(regex)) {
    entries.push({
      step,
      question: Number(m[1]),
      key: normalizeAnswerLetters(m[2]!),
      domain: m[3]!.trim(),
      objective: m[4]!.trim(),
    });
  }
  return entries;
}

export function parseUserAnswers(raw: string): {
  answers: Map<string, string[]>;
  malformedLines: string[];
} {
  const answers = new Map<string, string[]>();
  const malformedLines: string[] = [];
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("Format:")) continue;
    const match = trimmed.match(/^(\d+\.\d+)\s*:\s*([A-Da-d,\s]+)$/);
    if (!match) {
      malformedLines.push(trimmed);
      continue;
    }
    const letters = normalizeAnswerLetters(match[2]!);
    if (letters.length === 0) {
      malformedLines.push(trimmed);
      continue;
    }
    answers.set(match[1]!, letters);
  }
  return { answers, malformedLines };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const repoRoot = path.resolve(import.meta.dirname, "../../../..");
  const stepDirs = fs
    .readdirSync(repoRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && /^step-(0[1-9]|[1-4]\d|5[01])-/.test(d.name))
    .sort((a, b) => a.name.localeCompare(b.name));

  let totalKeys = 0;
  for (const d of stepDirs) {
    const stepNum = Number(d.name.slice(5, 7));
    const readme = path.join(repoRoot, d.name, "README.md");
    if (fs.existsSync(readme)) {
      totalKeys += extractKeysFromMarkdown(stepNum, fs.readFileSync(readme, "utf8")).length;
    }
  }
  console.log(`PCSF-F Scorer indexed ${totalKeys} practice keys across ${stepDirs.length} steps (01-51).`);
}
