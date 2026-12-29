import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

export interface AdmittedKsorRule {
  id: string;
  version: string;
  title: string;
  status: "approved";
  admitted: true;
  approvedBy: string;
}

/**
 * Loads ONLY rules that `ksor build` / human approval admitted (`status: approved` AND `admitted: true`).
 * Draft rules are strictly excluded so unverified AI text can never reach the worker.
 */
export function loadAdmittedKsorRules(
  rulesDir: string = resolve(import.meta.dirname, "../../../ksor/knowledge/rules"),
): AdmittedKsorRule[] {
  const files = readdirSync(rulesDir).filter((f) => f.endsWith(".md")).sort();
  const admitted: AdmittedKsorRule[] = [];

  for (const file of files) {
    const content = readFileSync(join(rulesDir, file), "utf8");
    const statusMatch = content.match(/^status:\s*(.+)$/m);
    const admittedMatch = content.match(/^admitted:\s*(.+)$/m);
    const idMatch = content.match(/^id:\s*(.+)$/m);
    const titleMatch = content.match(/^title:\s*"?([^"\r\n]+)"?$/m);
    const byMatch = content.match(/^\s+by:\s*(.+)$/m);

    const status = statusMatch?.[1]?.trim();
    const isAdmitted = admittedMatch?.[1]?.trim() === "true";

    if (status === "approved" && isAdmitted && idMatch?.[1] && byMatch?.[1]) {
      admitted.push({
        id: idMatch[1].trim(),
        version: "1.0.0",
        title: titleMatch?.[1]?.trim() ?? idMatch[1].trim(),
        status: "approved",
        admitted: true,
        approvedBy: byMatch[1].trim(),
      });
    }
  }
  return admitted;
}
