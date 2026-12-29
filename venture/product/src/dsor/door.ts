import { assertRoleAllows, type TenantContext } from "../auth/tenant.ts";
import type { LedgerEntry, LedgerPort, PostEntryCommand } from "./port.ts";

/**
 * Step 18: Governed Door (DSoR) implementing Section 21 Command Pipeline:
 *   1. Identity & Tenant (`ctx` from verified tenant module — NEVER tool input)
 *   2. Authority re-checked via role contract (deny by default)
 *   3. Controls (currency check, duplicate receipt hash, approval threshold >= 50000 minor)
 *   4. Decision recorded BEFORE returning any answer (refusals included!)
 *   5. Intent recorded BEFORE any side effect
 *   6. Adapter call — OUTCOME_UNKNOWN never reported as success or failure
 *   7. Immutable append-only audit log (no update/delete methods exposed)
 */
export interface DsorAuditRecord {
  id: string;
  phase: "DECISION" | "INTENT" | "OUTCOME";
  companyId: string;
  userId: string;
  role: string;
  action: string;
  status: "ALLOWED" | "REFUSED" | "PENDING_APPROVAL" | "POSTED" | "OUTCOME_UNKNOWN";
  idempotencyKey: string;
  detail: string;
  ksorRuleRef?: string;
  recordedAt: string;
}

export type DoorResponse =
  | { status: "POSTED"; entry: LedgerEntry; alreadyExisted: boolean; evidenceId: string }
  | { status: "PENDING_APPROVAL"; reason: string; evidenceId: string }
  | { status: "REFUSED"; reason: string; evidenceId: string }
  | { status: "OUTCOME_UNKNOWN"; reason: string; evidenceId: string };

const APPROVAL_THRESHOLD_MINOR = 50_000; // $500.00

export class DsorDoor {
  private readonly auditLog: DsorAuditRecord[] = [];
  private readonly baseCurrencyByCompany: Map<string, string>;
  private readonly adapterByCompany: Map<string, LedgerPort>;
  private readonly defaultAdapter: LedgerPort;

  constructor(
    defaultAdapter: LedgerPort,
    baseCurrencyByCompany: Map<string, string> = new Map(),
    adapterByCompany: Map<string, LedgerPort> = new Map(),
  ) {
    this.defaultAdapter = defaultAdapter;
    this.baseCurrencyByCompany = baseCurrencyByCompany;
    this.adapterByCompany = adapterByCompany;
  }

  private appendAudit(rec: Omit<DsorAuditRecord, "id" | "recordedAt">): DsorAuditRecord {
    const full: DsorAuditRecord = {
      ...rec,
      id: `aud_${this.auditLog.length + 1}`,
      recordedAt: new Date().toISOString(),
    };
    this.auditLog.push(Object.freeze(full));
    return full;
  }

  /** Read-only snapshot of append-only audit records (no mutation API exists). */
  getAuditLog(ctx: TenantContext): ReadonlyArray<DsorAuditRecord> {
    return this.auditLog.filter((r) => r.companyId === ctx.companyId);
  }

  async postEntry(ctx: TenantContext, cmd: PostEntryCommand): Promise<DoorResponse> {
    const adapter = this.adapterByCompany.get(ctx.companyId) ?? this.defaultAdapter;
    const baseCurrency = (this.baseCurrencyByCompany.get(ctx.companyId) ?? "USD").toUpperCase();

    // Step 2: Authority check (deny by default)
    try {
      assertRoleAllows(ctx, "post_entries");
    } catch (err) {
      const dec = this.appendAudit({
        phase: "DECISION",
        companyId: ctx.companyId,
        userId: ctx.userId,
        role: ctx.role,
        action: "post_entries",
        status: "REFUSED",
        idempotencyKey: cmd.idempotencyKey,
        detail: err instanceof Error ? err.message : "Forbidden",
        ksorRuleRef: cmd.ksorRuleRef,
      });
      return { status: "REFUSED", reason: dec.detail, evidenceId: dec.id };
    }

    // Step 3a: Currency control
    if (cmd.currency.toUpperCase() !== baseCurrency) {
      const dec = this.appendAudit({
        phase: "DECISION",
        companyId: ctx.companyId,
        userId: ctx.userId,
        role: ctx.role,
        action: "post_entries",
        status: "REFUSED",
        idempotencyKey: cmd.idempotencyKey,
        detail: `needs_fx_review: ${cmd.currency} !== ${baseCurrency}`,
        ksorRuleRef: cmd.ksorRuleRef ?? "09-foreign-currency-review@1.0.0",
      });
      return { status: "REFUSED", reason: dec.detail, evidenceId: dec.id };
    }

    // Step 3b: Duplicate receipt hash check
    if (cmd.receiptHash) {
      const dup = await adapter.findByReceiptHash(ctx, cmd.receiptHash);
      if (dup && dup.idempotencyKey !== cmd.idempotencyKey) {
        const dec = this.appendAudit({
          phase: "DECISION",
          companyId: ctx.companyId,
          userId: ctx.userId,
          role: ctx.role,
          action: "post_entries",
          status: "REFUSED",
          idempotencyKey: cmd.idempotencyKey,
          detail: `duplicate_suspected: matches existing entry ${dup.id}`,
          ksorRuleRef: cmd.ksorRuleRef ?? "10-duplicate-detection@1.0.0",
        });
        return { status: "REFUSED", reason: dec.detail, evidenceId: dec.id };
      }
    }

    // Step 3c: Approval threshold check (abs amount >= $500)
    if (Math.abs(cmd.amountMinor) >= APPROVAL_THRESHOLD_MINOR) {
      const dec = this.appendAudit({
        phase: "DECISION",
        companyId: ctx.companyId,
        userId: ctx.userId,
        role: ctx.role,
        action: "post_entries",
        status: "PENDING_APPROVAL",
        idempotencyKey: cmd.idempotencyKey,
        detail: `Amount ${cmd.amountMinor} >= threshold ${APPROVAL_THRESHOLD_MINOR}; human reviewer link required.`,
        ksorRuleRef: cmd.ksorRuleRef,
      });
      return { status: "PENDING_APPROVAL", reason: dec.detail, evidenceId: dec.id };
    }

    // Step 4: Record DECISION before side effect
    this.appendAudit({
      phase: "DECISION",
      companyId: ctx.companyId,
      userId: ctx.userId,
      role: ctx.role,
      action: "post_entries",
      status: "ALLOWED",
      idempotencyKey: cmd.idempotencyKey,
      detail: `Allowed on adapter=${adapter.adapterName}`,
      ksorRuleRef: cmd.ksorRuleRef,
    });

    // Step 5: Record INTENT before side effect
    this.appendAudit({
      phase: "INTENT",
      companyId: ctx.companyId,
      userId: ctx.userId,
      role: ctx.role,
      action: "post_entries",
      status: "ALLOWED",
      idempotencyKey: cmd.idempotencyKey,
      detail: `Calling ${adapter.adapterName}.postEntry`,
      ksorRuleRef: cmd.ksorRuleRef,
    });

    // Step 6: Execute via port
    const res = await adapter.postEntry(ctx, cmd);

    if (res.status === "OUTCOME_UNKNOWN") {
      const out = this.appendAudit({
        phase: "OUTCOME",
        companyId: ctx.companyId,
        userId: ctx.userId,
        role: ctx.role,
        action: "post_entries",
        status: "OUTCOME_UNKNOWN",
        idempotencyKey: cmd.idempotencyKey,
        detail: res.reason,
        ksorRuleRef: cmd.ksorRuleRef,
      });
      return { status: "OUTCOME_UNKNOWN", reason: res.reason, evidenceId: out.id };
    }

    const out = this.appendAudit({
      phase: "OUTCOME",
      companyId: ctx.companyId,
      userId: ctx.userId,
      role: ctx.role,
      action: "post_entries",
      status: "POSTED",
      idempotencyKey: cmd.idempotencyKey,
      detail: `entry=${res.entry.id}, alreadyExisted=${res.alreadyExisted}`,
      ksorRuleRef: cmd.ksorRuleRef,
    });

    return {
      status: "POSTED",
      entry: res.entry,
      alreadyExisted: res.alreadyExisted,
      evidenceId: out.id,
    };
  }
}
