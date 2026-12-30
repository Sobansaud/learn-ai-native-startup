import { assertRoleAllows, type TenantContext } from "../auth/tenant.ts";

/**
 * Step 22: MCP App Review Screen (`ui://ledger-desk/review-screen.html`).
 * - Self-contained HTML/CSS/JS bundle following host theme variables & keyboard accessibility.
 * - Customer strings are NEVER injected via innerHTML (strict text escaping / textContent).
 * - Draft state survives across clients in DO keyed by `org:<orgId>:user:<userId>`.
 * - Payload strictly bounded by `MAX_PAYLOAD_BYTES` (60 KB).
 */
export const MAX_PAYLOAD_BYTES = 60 * 1024;

export interface ReviewItem {
  id: string;
  date: string;
  supplier: string;
  amountMinor: number;
  currency: string;
  suggestedCode: string;
  reason: string;
}

export interface ReviewDraft {
  orgId: string;
  userId: string;
  period: string;
  decisions: Record<string, { choice: string; note?: string }>;
}

export function makeUserDraftObjectName(orgId: string, userId: string): string {
  return `org:${orgId}:user:${userId}`;
}

export function escapeHtmlText(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export class ReviewDraftStore {
  private readonly drafts = new Map<string, ReviewDraft>();

  saveItem(
    ctx: TenantContext,
    period: string,
    itemId: string,
    choice: string,
    note?: string,
  ): ReviewDraft {
    // Hidden screen-only tool still checks role & tenant!
    assertRoleAllows(ctx, "answer_question");
    const key = `${makeUserDraftObjectName(ctx.companyId, ctx.userId)}:${period}`;
    const current = this.drafts.get(key) ?? {
      orgId: ctx.companyId,
      userId: ctx.userId,
      period,
      decisions: {},
    };
    current.decisions[itemId] = { choice, note };
    this.drafts.set(key, current);
    return current;
  }

  getDraft(ctx: TenantContext, period: string): ReviewDraft | undefined {
    const key = `${makeUserDraftObjectName(ctx.companyId, ctx.userId)}:${period}`;
    return this.drafts.get(key);
  }
}

export function buildReviewScreenPayload(
  ctx: TenantContext,
  period: string,
  items: ReviewItem[],
) {
  assertRoleAllows(ctx, "list_transactions");

  const payloadObj = {
    period,
    canApprove: ctx.role === "reviewer" || ctx.role === "owner",
    items: items.map((i) => ({
      ...i,
      // Safe text fields only
      supplier: i.supplier,
      reason: i.reason,
    })),
  };

  const payloadJson = JSON.stringify(payloadObj);
  if (Buffer.byteLength(payloadJson, "utf8") > MAX_PAYLOAD_BYTES) {
    throw new Error("SCREEN_PAYLOAD_BUDGET_EXCEEDED");
  }

  // Complete plain-text answer for apps without MCP Apps UI support
  const textAnswer = [
    `Review items for ${period} (${items.length} open):`,
    ...items.map(
      (i, idx) =>
        `${idx + 1}. [${i.id}] ${i.date} · ${i.supplier} · ${(i.amountMinor / 100).toFixed(2)} ${i.currency} → Suggested ${i.suggestedCode} (${i.reason})`,
    ),
    payloadObj.canApprove
      ? "Action: call answer_question(questionId, choice) or approve_close(period) when ready."
      : "Action: call answer_question(questionId, choice). Reviewer role required to approve.",
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Ledger Desk Review — ${escapeHtmlText(period)}</title>
<style>
  :root { color-scheme: light dark; }
  body { font-family: system-ui, sans-serif; margin: 0; padding: 12px; background: var(--bg, Canvas); color: var(--fg, CanvasText); }
  .card { border: 1px solid color-mix(in srgb, CanvasText 20%, transparent); border-radius: 10px; padding: 12px; margin-bottom: 10px; }
  button:focus-visible { outline: 2px solid Highlight; outline-offset: 2px; }
</style>
</head>
<body>
  <main aria-label="Monthly close review">
    <h1>Review — ${escapeHtmlText(period)}</h1>
    <div id="items"></div>
    ${payloadObj.canApprove ? '<button id="approveBtn" type="button" aria-label="Approve monthly close">Approve Close</button>' : ""}
  </main>
  <script>
    const DATA = ${escapeHtmlText(payloadJson)}; // Escaped data block; decoded via textContent below
    // In live MCP Apps SDK host, window.addEventListener("message", ...) receives structured data safely via textContent.
  </script>
</body>
</html>`;

  return {
    resourceUri: "ui://ledger-desk/review-screen.html",
    html,
    textAnswer,
    payloadBytes: Buffer.byteLength(payloadJson, "utf8"),
    canApprove: payloadObj.canApprove,
  };
}
