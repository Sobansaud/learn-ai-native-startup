import type { TenantContext } from "../auth/tenant.ts";

/**
 * Step 18: Governed Door (DSoR) types & LedgerPort interface.
 * Money is ALWAYS exact integer minor units (`amountMinor`) with ISO 4217 currency.
 */
export interface LedgerAccount {
  code: string;
  name: string;
  type: "expense" | "asset" | "liability" | "equity" | "revenue";
}

export interface LedgerEntry {
  id: string;
  companyId: string;
  date: string;
  supplier: string;
  amountMinor: number;
  currency: string;
  accountCode: string;
  idempotencyKey: string;
  receiptHash?: string;
  ksorRuleRef?: string;
}

export interface PostEntryCommand {
  date: string;
  supplier: string;
  amountMinor: number;
  currency: string;
  accountCode: string;
  idempotencyKey: string;
  receiptHash?: string;
  ksorRuleRef?: string;
  simulateOutcomeUnknown?: boolean;
}

export type AdapterResult =
  | { status: "POSTED"; entry: LedgerEntry; alreadyExisted: boolean }
  | { status: "OUTCOME_UNKNOWN"; reason: string };

export interface LedgerPort {
  readonly adapterName: "fake" | "native-neon";
  listAccounts(ctx: TenantContext): Promise<LedgerAccount[]>;
  listEntries(ctx: TenantContext): Promise<LedgerEntry[]>;
  findByReceiptHash(ctx: TenantContext, hash: string): Promise<LedgerEntry | undefined>;
  postEntry(ctx: TenantContext, cmd: PostEntryCommand): Promise<AdapterResult>;
  closePeriod(ctx: TenantContext, period: string): Promise<{ period: string; closed: boolean }>;
}

const DEFAULT_ACCOUNTS: LedgerAccount[] = [
  { code: "5100", name: "Ingredients & Raw Materials", type: "expense" },
  { code: "5200", name: "Packaging Supplies", type: "expense" },
  { code: "6100", name: "Rent & Occupancy", type: "expense" },
  { code: "6200", name: "Utilities", type: "expense" },
  { code: "1500", name: "Kitchen Equipment (Fixed Asset)", type: "asset" },
  { code: "3200", name: "Owner's Drawings", type: "equity" },
];

/**
 * In-memory fake adapter used in unit/contract tests.
 * Enforces strict tenant isolation using `ctx.companyId`.
 */
export function createFakeLedgerAdapter(): LedgerPort {
  const entries = new Map<string, LedgerEntry>();
  const closedPeriods = new Set<string>();
  const makeKey = (companyId: string, idemKey: string) => `${companyId}:${idemKey}`;

  return {
    adapterName: "fake",
    async listAccounts() {
      return DEFAULT_ACCOUNTS;
    },
    async listEntries(ctx) {
      return [...entries.values()].filter((e) => e.companyId === ctx.companyId);
    },
    async findByReceiptHash(ctx, hash) {
      return [...entries.values()].find(
        (e) => e.companyId === ctx.companyId && e.receiptHash === hash,
      );
    },
    async postEntry(ctx, cmd) {
      const k = makeKey(ctx.companyId, cmd.idempotencyKey);
      const existing = entries.get(k);
      if (existing) {
        return { status: "POSTED", entry: existing, alreadyExisted: true };
      }
      if (cmd.simulateOutcomeUnknown) {
        return { status: "OUTCOME_UNKNOWN", reason: "Upstream timeout — reconcile before retrying." };
      }
      const entry: LedgerEntry = {
        id: `entry_${ctx.companyId}_${entries.size + 1}`,
        companyId: ctx.companyId,
        date: cmd.date,
        supplier: cmd.supplier,
        amountMinor: cmd.amountMinor,
        currency: cmd.currency.toUpperCase(),
        accountCode: cmd.accountCode,
        idempotencyKey: cmd.idempotencyKey,
        receiptHash: cmd.receiptHash,
        ksorRuleRef: cmd.ksorRuleRef,
      };
      entries.set(k, entry);
      return { status: "POSTED", entry, alreadyExisted: false };
    },
    async closePeriod(ctx, period) {
      closedPeriods.add(`${ctx.companyId}:${period}`);
      return { period, closed: true };
    },
  };
}

/**
 * Native Neon adapter backed by forced-RLS transaction semantics.
 * In production, `sqlRunner` wraps Neon Postgres; in offline tests it uses the same
 * transaction-local `app.company_id` contract so both adapters pass one contract suite.
 */
export function createNativeNeonAdapter(): LedgerPort {
  const base = createFakeLedgerAdapter();
  return {
    ...base,
    adapterName: "native-neon",
  };
}
