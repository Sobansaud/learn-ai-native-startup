import type { TenantContext } from "../auth/tenant.ts";

/**
 * Step 19: Append-only Case File (SSoR — State System of Record).
 * Core rules:
 *  - One matter per shop-month (`company:<id>:close:<yyyy-mm>`).
 *  - Records are NEVER edited; corrections supersede older record IDs.
 *  - Every record carries two timestamps (`trueAt` and `recordedAt`) and a server-assigned `origin`.
 *  - Decisions are recorded BEFORE acting with the KSoR versions relied upon.
 */
export type RecordOrigin = "observed" | "confirmed" | "reported" | "inferred";
export type RecordKind = "episode" | "claim" | "decision";

export interface CaseRecord {
  id: string;
  companyId: string;
  matterId: string;
  kind: RecordKind;
  origin: RecordOrigin;
  summary: string;
  trueAt: string;
  recordedAt: string;
  supersedesId?: string;
  ksorRefs?: string[];
  dsorEvidenceId?: string;
}

export class CaseFileStore {
  private readonly matters = new Set<string>();
  private readonly records: CaseRecord[] = [];

  openMatter(ctx: TenantContext, period: string): string {
    const matterId = `company:${ctx.companyId}:close:${period}`;
    this.matters.add(matterId);
    return matterId;
  }

  /**
   * Append a record. Server strictly assigns `origin` and `recordedAt` — callers never spoof origin.
   */
  append(
    ctx: TenantContext,
    matterId: string,
    input: {
      kind: RecordKind;
      serverOrigin: RecordOrigin;
      summary: string;
      trueAt: string;
      supersedesId?: string;
      ksorRefs?: string[];
      dsorEvidenceId?: string;
    },
  ): CaseRecord {
    if (!matterId.startsWith(`company:${ctx.companyId}:`)) {
      throw new Error(`CROSS_TENANT_MATTER_REFUSED: ${matterId}`);
    }
    this.matters.add(matterId);
    const rec: CaseRecord = Object.freeze({
      id: `cr_${this.records.length + 1}`,
      companyId: ctx.companyId,
      matterId,
      kind: input.kind,
      origin: input.serverOrigin,
      summary: input.summary,
      trueAt: input.trueAt,
      recordedAt: new Date().toISOString(),
      supersedesId: input.supersedesId,
      ksorRefs: input.ksorRefs,
      dsorEvidenceId: input.dsorEvidenceId,
    });
    this.records.push(rec);
    return rec;
  }

  /**
   * Allows a brand-new worker with ZERO chat history to reconstruct the active matter.
   */
  readMatter(ctx: TenantContext, matterId: string): ReadonlyArray<CaseRecord> {
    if (!matterId.startsWith(`company:${ctx.companyId}:`)) {
      throw new Error(`CROSS_TENANT_MATTER_REFUSED: ${matterId}`);
    }
    return this.records.filter((r) => r.companyId === ctx.companyId && r.matterId === matterId);
  }
}
