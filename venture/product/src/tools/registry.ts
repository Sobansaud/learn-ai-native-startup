import { assertRoleAllows, type Role, type TenantContext, type ToolAction } from "../auth/tenant.ts";
import type { DsorDoor } from "../dsor/door.ts";
import type { LedgerPort } from "../dsor/port.ts";
import type { AdmittedKsorRule } from "../ksor/loader.ts";

/**
 * Step 18 + 21: Single Tool Registry.
 * Defined ONCE here so both Face 1 (standalone AI Worker + WhatsApp)
 * and Face 2 (MCP connector in Step 21) reuse the exact same definitions and rules.
 */
export interface ToolDefinition {
  name: ToolAction;
  description: string;
  readOnly: boolean;
  destructive: boolean;
  allowedRoles: Role[];
}

export const TOOL_REGISTRY: ToolDefinition[] = [
  {
    name: "list_transactions",
    description: "List ledger entries for the authenticated company via the DSoR port.",
    readOnly: true,
    destructive: false,
    allowedRoles: ["viewer", "reviewer", "owner"],
  },
  {
    name: "suggest_category",
    description: "Suggest an account category citing an admitted KSoR rule ID and version.",
    readOnly: true,
    destructive: false,
    allowedRoles: ["viewer", "reviewer", "owner"],
  },
  {
    name: "record_expense",
    description: "Record an expense from chat + receipt via the governed DSoR door. Never guesses unreadable receipts.",
    readOnly: false,
    destructive: false,
    allowedRoles: ["owner"],
  },
  {
    name: "post_entries",
    description: "Post a verified journal entry through the governed DSoR door with an idempotency key.",
    readOnly: false,
    destructive: true,
    allowedRoles: ["owner"],
  },
  {
    name: "request_approval",
    description: "Send a signed, expiring approval link to the named reviewer and hibernate.",
    readOnly: false,
    destructive: false,
    allowedRoles: ["owner"],
  },
];

export async function runRecordExpenseTool(
  ctx: TenantContext,
  door: DsorDoor,
  port: LedgerPort,
  ksorRules: AdmittedKsorRule[],
  input: {
    supplier?: string;
    date?: string;
    amountMinor?: number;
    currency?: string;
    accountCode?: string;
    receiptHash?: string;
    unreadable?: boolean;
    idempotencyKey: string;
  },
) {
  assertRoleAllows(ctx, "record_expense");

  // Never guess missing or unreadable receipt fields.
  if (input.unreadable || !input.supplier || !input.date || input.amountMinor == null || !input.currency) {
    return {
      status: "NEEDS_OWNER_CLARIFICATION" as const,
      reason: "Receipt unreadable or missing supplier/date/amount/currency — asking owner instead of guessing.",
    };
  }

  const rule =
    ksorRules.find((r) => r.id === "01-ordinary-and-necessary-expense") ?? ksorRules[0];
  const ksorRuleRef = rule ? `${rule.id}@${rule.version}` : "unmapped";

  // Calls DSoR door only (NEVER queries database directly).
  const res = await door.postEntry(ctx, {
    supplier: input.supplier,
    date: input.date,
    amountMinor: input.amountMinor,
    currency: input.currency,
    accountCode: input.accountCode ?? "5100",
    receiptHash: input.receiptHash,
    idempotencyKey: input.idempotencyKey,
    ksorRuleRef,
  });

  // Also ensure `port` parameter reference stays typed cleanly for future reads
  void port;
  return res;
}
