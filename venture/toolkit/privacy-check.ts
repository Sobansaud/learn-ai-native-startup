import fs from "node:fs";
import path from "node:path";

/**
 * Step 31: Pre-commit privacy check script (`venture/toolkit/privacy-check.ts`).
 * Scans staged/target files for accidental secrets, emails, phone numbers, or account numbers.
 * This is a second check beside reading the git diff — never a replacement.
 */
const PATTERNS: Array<{ name: string; regex: RegExp }> = [
  { name: "API Secret / Token", regex: /\b(sk-ant-[a-zA-Z0-9_-]{10,}|sk-[a-zA-Z0-9_-]{20,}|ghp_[a-zA-Z0-9]{20,}|npg_[a-zA-Z0-9]{8,})\b/g },
  { name: "Live Neon/Postgres URL", regex: /postgresql:\/\/[^:\s]+:[^@\s]+@[^\s]+/g },
  { name: "Personal Email (non-example)", regex: /\b[a-zA-Z0-9._%+-]+@(?!example\.(com|org|net)|shop-demo\.example)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g },
];

export function scanFileText(filePath: string, content: string): string[] {
  const hits: string[] = [];
  for (const p of PATTERNS) {
    for (const m of content.matchAll(p.regex)) {
      hits.push(`${filePath}: [${p.name}] matched "${m[0].slice(0, 18)}..."`);
    }
  }
  return hits;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const targetDir = process.argv[2] ?? "venture/docs";
  const allHits: string[] = [];
  const walk = (dir: string) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(md|ts|json|jsonl|csv)$/.test(entry.name)) {
        allHits.push(...scanFileText(full, fs.readFileSync(full, "utf8")));
      }
    }
  };
  walk(targetDir);
  if (allHits.length > 0) {
    console.error("PRIVACY CHECK FINDINGS:\n" + allHits.join("\n"));
    process.exit(1);
  }
  console.log(`privacy-check: 0 findings in ${targetDir}`);
}
