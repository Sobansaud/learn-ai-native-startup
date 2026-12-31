import { assertRoleAllows, type MembershipRecord, type TenantContext } from "../auth/tenant.ts";

/**
 * Step 33: Security & Compliance Product Controls:
 * 1. Append-only AuditLogStore for actions outside DSoR (sign-ins, role changes, exports, deletions, admin).
 *    Readable ONLY by the company's owner (`audit_log_read`).
 * 2. Monthly Access Review generator per company.
 * 3. Retention policy & cleanup job per data class.
 */
export type AuditAction =
  | "sign_in"
  | "role_changed"
  | "data_exported"
  | "data_deleted"
  | "skill_approved"
  | "admin_action";

export interface AuditLogEntry {
  id: string;
  companyId: string;
  actorUserId: string;
  action: AuditAction;
  targetId?: string;
  createdAt: string;
}

export class AuditLogStore {
  private entries: AuditLogEntry[] = [];

  record(entry: Omit<AuditLogEntry, "id" | "createdAt"> & { createdAt?: string }): AuditLogEntry {
    const row: AuditLogEntry = {
      id: `aud_${this.entries.length + 1}`,
      companyId: entry.companyId,
      actorUserId: entry.actorUserId,
      action: entry.action,
      targetId: entry.targetId,
      createdAt: entry.createdAt ?? new Date().toISOString(),
    };
    this.entries.push(row);
    return row;
  }

  /**
   * Owner-only read of company audit log. Viewers and reviewers are refused.
   */
  listForOwner(ctx: TenantContext): AuditLogEntry[] {
    if (ctx.role !== "owner") {
      throw new Error(`FORBIDDEN_AUDIT_READ: role "${ctx.role}" cannot read audit logs`);
    }
    return this.entries.filter((e) => e.companyId === ctx.companyId);
  }
}

export interface AccessReviewReport {
  companyId: string;
  generatedAt: string;
  members: Array<{ userId: string; role: string; active: boolean }>;
}

export function generateMonthlyAccessReview(
  ctx: TenantContext,
  memberships: MembershipRecord[],
): AccessReviewReport {
  if (ctx.role !== "owner") {
    throw new Error(`FORBIDDEN_ACCESS_REVIEW: role "${ctx.role}" cannot run access review`);
  }
  assertRoleAllows(ctx, "invite_member");
  return {
    companyId: ctx.companyId,
    generatedAt: new Date().toISOString(),
    members: memberships
      .filter((m) => m.companyId === ctx.companyId)
      .map((m) => ({ userId: m.userId, role: m.role, active: m.active })),
  };
}

export const RETENTION_POLICY_DAYS = {
  privacy_placeholders: 3, // 72 hours
  ai_gateway_logs: 7,
  model_request_logs: 30,
  audit_logs: 395, // 13 months for annual buyer review
  dsor_financial_records: 2555, // 7 years statutory retention
} as const;
