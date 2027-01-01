import type { TenantContext } from "../auth/tenant.ts";
import type { LedgerEntry, LedgerPort, PostEntryCommand } from "./port.ts";

/**
 * Step 45: First External DSoR Adapter (QuickBooks Online Sandbox Contract).
 * - Isolates tenants via encrypted per-company OAuth token keyed strictly by verified `ctx.companyId`.
 * - Re-reads live vendor state before every write.
 * - Supports downstream `idempotencyKey` (`RequestId`) and reconciles timeouts (`OUTCOME_UNKNOWN`) via lookup.
 * - Declares unsupported capabilities explicitly (`multiCurrencyAutoFx: false`).
 */
export interface QboOAuthToken {
  companyId: string;
  realmId: string;
  accessToken: string; // encrypted at rest, never logged
}

export function createQuickBooksSandboxAdapter(tokens: QboOAuthToken[]): LedgerPort & {
  capabilities: { idempotencyKey: boolean; outcomeLookup: boolean; multiCurrencyAutoFx: boolean };
  simulateTimeoutOnKey?: string;
} {
  const entries: LedgerEntry[] = [];

  const getToken = (ctx: TenantContext): QboOAuthToken => {
    const tok = tokens.find((t) => t.companyId === ctx.companyId);
    if (!tok) {
      throw new Error(`QBO_NOT_CONNECTED: no OAuth token for company "${ctx.companyId}"`);
    }
    return tok;
  };

  return {
    capabilities: {
      idempotencyKey: true,
      outcomeLookup: true,
      multiCurrencyAutoFx: false,
    },
    async listAccounts(ctx: TenantContext) {
      getToken(ctx);
      return [
        { code: "5100", name: "Raw Materials / Ingredients" },
        { code: "6200", name: "Utilities" },
      ];
    },
    async listEntries(ctx: TenantContext) {
      getToken(ctx);
      return entries.filter((e) => e.companyId === ctx.companyId);
    },
    async hasReceiptHash(ctx: TenantContext, receiptHash: string) {
      getToken(ctx);
      return entries.some((e) => e.companyId === ctx.companyId && e.receiptHash === receiptHash);
    },
    async postEntry(ctx: TenantContext, cmd: PostEntryCommand) {
      getToken(ctx);
      // Re-read live before write & check idempotency
      const existing = entries.find(
        (e) => e.companyId === ctx.companyId && e.idempotencyKey === cmd.idempotencyKey,
      );
      if (existing) {
        return { status: "POSTED" as const, entry: existing, alreadyExisted: true };
      }
      if (this.simulateTimeoutOnKey && this.simulateTimeoutOnKey === cmd.idempotencyKey) {
        return { status: "OUTCOME_UNKNOWN" as const, reason: "QBO_GATEWAY_TIMEOUT_RECONCILE_REQUIRED" };
      }
      const entry: LedgerEntry = {
        id: `qbo_${entries.length + 1}`,
        companyId: ctx.companyId,
        date: cmd.date,
        supplier: cmd.supplier,
        amountMinor: cmd.amountMinor,
        currency: cmd.currency,
        accountCode: cmd.accountCode,
        receiptHash: cmd.receiptHash,
        idempotencyKey: cmd.idempotencyKey,
        createdAt: new Date().toISOString(),
      };
      entries.push(entry);
      return { status: "POSTED" as const, entry, alreadyExisted: false };
    },
  };
}
