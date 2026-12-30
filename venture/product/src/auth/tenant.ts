/**
 * Step 20: Single Tenant Module & Role Contract (Better Auth + Organization Plugin model).
 * Rule: company_id and role ALWAYS come from verified session/assignment re-checked in DB,
 * NEVER from tool input, HTTP headers, chat text, or model output.
 */
export type Role = "owner" | "reviewer" | "viewer";

export interface TenantContext {
  userId: string;
  companyId: string;
  role: Role;
  verifiedAt: string;
}

export interface MembershipRecord {
  userId: string;
  companyId: string;
  role: Role;
  active: boolean;
}

export type ToolAction =
  | "list_transactions"
  | "suggest_category"
  | "ask_owner"
  | "answer_question"
  | "record_expense"
  | "post_entries"
  | "request_approval"
  | "approve_close"
  | "start_monthly_close"
  | "invite_member";

export const ROLE_PERMISSIONS: Record<Role, ReadonlySet<ToolAction>> = {
  viewer: new Set(["list_transactions", "suggest_category"]),
  reviewer: new Set([
    "list_transactions",
    "suggest_category",
    "ask_owner",
    "answer_question",
    "approve_close",
  ]),
  owner: new Set([
    "list_transactions",
    "suggest_category",
    "ask_owner",
    "answer_question",
    "record_expense",
    "post_entries",
    "request_approval",
    "approve_close",
    "start_monthly_close",
    "invite_member",
  ]),
};

export function assertRoleAllows(ctx: TenantContext, action: ToolAction): void {
  const allowed = ROLE_PERMISSIONS[ctx.role];
  if (!allowed || !allowed.has(action)) {
    throw new Error(`FORBIDDEN_ROLE: role "${ctx.role}" cannot perform "${action}".`);
  }
}

/**
 * Resolves TenantContext from verified session + LIVE DB membership check
 * so role downgrades or removals take effect immediately on the next request.
 */
export function resolveTenantContext(
  session: { userId: string; activeOrganizationId: string } | null,
  memberships: MembershipRecord[],
  claimedCompanyId?: string,
): TenantContext {
  if (!session) {
    throw new Error("UNAUTHENTICATED: missing verified session.");
  }

  // Hard rule: refuse any explicit attempt to target a different company.
  if (claimedCompanyId && claimedCompanyId !== session.activeOrganizationId) {
    throw new Error(
      `CROSS_TENANT_REFUSED: session is "${session.activeOrganizationId}", request claimed "${claimedCompanyId}".`,
    );
  }

  const member = memberships.find(
    (m) =>
      m.userId === session.userId &&
      m.companyId === session.activeOrganizationId &&
      m.active,
  );

  if (!member) {
    throw new Error("MEMBERSHIP_REVOKED: user is not an active member of this company.");
  }

  return {
    userId: member.userId,
    companyId: member.companyId,
    role: member.role,
    verifiedAt: new Date().toISOString(),
  };
}
