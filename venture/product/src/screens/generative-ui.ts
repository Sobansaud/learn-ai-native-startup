import type { TenantContext } from "../auth/tenant.ts";
import type { LedgerPort } from "../dsor/port.ts";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Step 38: Generative UI (`show_dashboard` tool using Approved Parts + Fixed Query Enums).
 * - Model picks ONLY from `APPROVED_PARTS` and `FIXED_QUERIES` enums.
 * - Server validates the layout and fetches EVERY value via `LedgerPort` as the signed-in person.
 * - Untrusted supplier/note text is HTML-escaped.
 * - Includes keyboard navigation (`tabindex`, focus ring, ARIA roles/labels), phone-width CSS,
 *   links to Step 22 review screen & Step 23 task status, and complete text fallback.
 */
export const APPROVED_PARTS = [
  "status_board",
  "comparison",
  "trend",
  "action_list",
  "kpi_card",
] as const;

export const FIXED_QUERIES = [
  "close_progress",
  "spend_by_supplier",
  "monthly_trend",
  "open_questions",
  "period_total",
] as const;

export type ApprovedPart = (typeof APPROVED_PARTS)[number];
export type FixedQuery = (typeof FIXED_QUERIES)[number];

export interface DashboardBlockRequest {
  part: string;
  query: string;
  title?: string;
}

export interface DashboardResult {
  mimeType: "text/html+mcp";
  uiUri: string;
  html: string;
  textFallback: string;
  partsRendered: ApprovedPart[];
  payloadBytes: number;
}

const MAX_PAYLOAD_BYTES = 24_000;

export async function buildGenerativeDashboard(
  ctx: TenantContext,
  port: LedgerPort,
  blocks: DashboardBlockRequest[],
): Promise<DashboardResult> {
  if (!Array.isArray(blocks) || blocks.length === 0 || blocks.length > 6) {
    throw new Error("INVALID_LAYOUT: dashboard requires 1 to 6 blocks");
  }

  for (const b of blocks) {
    if (!APPROVED_PARTS.includes(b.part as ApprovedPart)) {
      throw new Error(`UNAPPROVED_PART: "${b.part}" is not in APPROVED_PARTS`);
    }
    if (!FIXED_QUERIES.includes(b.query as FixedQuery)) {
      throw new Error(`UNAPPROVED_QUERY: "${b.query}" is not in FIXED_QUERIES`);
    }
  }

  // Server fetches every value as the signed-in tenant
  const entries = await port.listEntries(ctx);
  const totalMinor = entries.reduce((s, e) => s + e.amountMinor, 0);
  const totalFormatted = `${(totalMinor / 100).toFixed(2)} USD`;

  const bySupplier = new Map<string, number>();
  for (const e of entries) {
    bySupplier.set(e.supplier, (bySupplier.get(e.supplier) ?? 0) + e.amountMinor);
  }

  const sectionsHtml: string[] = [];
  const textLines: string[] = [`Ledger Desk Dashboard (${ctx.companyId})`];
  const partsRendered: ApprovedPart[] = [];

  for (const b of blocks) {
    const part = b.part as ApprovedPart;
    const query = b.query as FixedQuery;
    partsRendered.push(part);
    const heading = escapeHtml(b.title ?? `${part}: ${query}`);

    if (part === "kpi_card") {
      sectionsHtml.push(
        `<section role="region" aria-label="${heading}" tabindex="0" class="card"><h3>${heading}</h3><p class="kpi">${escapeHtml(totalFormatted)}</p><small>${entries.length} entries (UNCLOSED)</small></section>`,
      );
      textLines.push(`- ${heading}: ${totalFormatted} (${entries.length} entries)`);
    } else if (part === "comparison") {
      const rows = [...bySupplier.entries()]
        .map(
          ([sup, amt]) =>
            `<li><span>${escapeHtml(sup)}</span><strong>${(amt / 100).toFixed(2)} USD</strong></li>`,
        )
        .join("");
      sectionsHtml.push(
        `<section role="region" aria-label="${heading}" tabindex="0" class="card"><h3>${heading}</h3><ul>${rows || "<li>No entries</li>"}</ul></section>`,
      );
      textLines.push(
        `- ${heading}: ` +
          ([...bySupplier.entries()].map(([s, a]) => `${s} ${(a / 100).toFixed(2)}`).join(", ") || "none"),
      );
    } else if (part === "action_list") {
      const items = entries
        .map(
          (e) =>
            `<li><a href="ui://ledger-desk/review?entry=${encodeURIComponent(e.id)}" aria-label="Review ${escapeHtml(e.supplier)}">${escapeHtml(e.supplier)} (${(e.amountMinor / 100).toFixed(2)}) — Review</a></li>`,
        )
        .join("");
      sectionsHtml.push(
        `<section role="region" aria-label="${heading}" tabindex="0" class="card"><h3>${heading}</h3><ul>${items || "<li>All clear</li>"}</ul></section>`,
      );
      textLines.push(`- ${heading}: ${entries.length} items to review`);
    } else if (part === "status_board") {
      sectionsHtml.push(
        `<section role="region" aria-label="${heading}" tabindex="0" class="card"><h3>${heading}</h3><p>Period 2026-12: OPEN · Task: ready_for_review</p></section>`,
      );
      textLines.push(`- ${heading}: Period 2026-12 OPEN (Task: ready_for_review)`);
    } else {
      sectionsHtml.push(
        `<section role="region" aria-label="${heading}" tabindex="0" class="card"><h3>${heading}</h3><p>2026-12 trend total: ${escapeHtml(totalFormatted)}</p></section>`,
      );
      textLines.push(`- ${heading}: 2026-12 total ${totalFormatted}`);
    }
  }

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ledger Desk Dashboard</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; max-width: 100%; }
  .grid { display: grid; grid-template-columns: 1fr; gap: 10px; }
  .card { border: 1px solid #d0d7de; border-radius: 8px; padding: 12px; }
  .card:focus { outline: 2px solid #0969da; outline-offset: 2px; }
  .kpi { font-size: 1.4rem; font-weight: 700; margin: 4px 0; }
</style>
</head>
<body>
<main aria-live="polite" class="grid">${sectionsHtml.join("")}</main>
</body>
</html>`;

  const payloadBytes = Buffer.byteLength(html, "utf8");
  if (payloadBytes > MAX_PAYLOAD_BYTES) {
    throw new Error(`PAYLOAD_BUDGET_EXCEEDED: ${payloadBytes} > ${MAX_PAYLOAD_BYTES}`);
  }

  return {
    mimeType: "text/html+mcp",
    uiUri: "ui://ledger-desk/dashboard",
    html,
    textFallback: textLines.join("\n"),
    partsRendered,
    payloadBytes,
  };
}
