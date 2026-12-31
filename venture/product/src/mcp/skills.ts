import type { Role, TenantContext } from "../auth/tenant.ts";
import type { AuditLogStore } from "../security/compliance.ts";

/**
 * Step 39: Skills over MCP Extension.
 * - Serves shared skill (expert-approved) + per-company skills (owner-approved, RLS-isolated).
 * - Draft versions are NEVER served.
 * - Caller-specific responses carry `Cache-Control: private, no-store`.
 * - Enforces owner-configured connection allowlist per role.
 */
export interface McpSkillRecord {
  id: string;
  scope: "shared" | "company";
  companyId?: string;
  version: string;
  status: "draft" | "approved";
  description: string;
  body: string;
  ksorSources: string[];
}

export class SkillsOverMcpServer {
  private skills: McpSkillRecord[] = [
    {
      id: "ledger-desk-monthly-close",
      scope: "shared",
      version: "1.0.0",
      status: "approved",
      description: "Prepare a retail shop's monthly close using Ledger Desk KSoR rules.",
      body: "1. Check uncategorized entries. 2. Flag mixed personal/business receipts. 3. Never auto-approve close.",
      ksorSources: ["01-ordinary-and-necessary-expense@1.0", "16-month-end-cutoff-wd5@1.0"],
    },
  ];
  private allowedConnectRoles = new Map<string, Set<Role>>();

  setAllowedConnectRoles(companyId: string, roles: Role[]): void {
    this.allowedConnectRoles.set(companyId, new Set(roles));
  }

  assertCanConnect(ctx: TenantContext): void {
    const allowed = this.allowedConnectRoles.get(ctx.companyId) ?? new Set<Role>(["owner", "reviewer"]);
    if (!allowed.has(ctx.role)) {
      throw new Error(`CONNECTION_NOT_ALLOWED: role "${ctx.role}" is not permitted to connect MCP`);
    }
  }

  upsertCompanySkill(skill: McpSkillRecord): void {
    if (skill.scope !== "company" || !skill.companyId) {
      throw new Error("Company skill requires scope='company' and companyId");
    }
    this.skills = this.skills.filter(
      (s) => !(s.id === skill.id && s.companyId === skill.companyId && s.version === skill.version),
    );
    this.skills.push(skill);
  }

  approveCompanySkill(
    ctx: TenantContext,
    skillId: string,
    version: string,
    audit: AuditLogStore,
  ): McpSkillRecord {
    if (ctx.role !== "owner") {
      throw new Error("ONLY_OWNER_MAY_APPROVE_COMPANY_SKILL");
    }
    const found = this.skills.find(
      (s) => s.scope === "company" && s.companyId === ctx.companyId && s.id === skillId && s.version === version,
    );
    if (!found) throw new Error(`SKILL_NOT_FOUND: ${skillId}@${version}`);
    found.status = "approved";
    audit.record({
      companyId: ctx.companyId,
      actorUserId: ctx.userId,
      action: "skill_approved",
      targetId: `${skillId}@${version}`,
    });
    return found;
  }

  listSkills(ctx: TenantContext): {
    cacheControl: "private, no-store";
    skills: Array<{ id: string; scope: "shared" | "company"; version: string; description: string }>;
  } {
    this.assertCanConnect(ctx);
    const visible = this.skills.filter(
      (s) =>
        s.status === "approved" &&
        (s.scope === "shared" || (s.scope === "company" && s.companyId === ctx.companyId)),
    );
    return {
      cacheControl: "private, no-store",
      skills: visible.map((s) => ({
        id: s.id,
        scope: s.scope,
        version: s.version,
        description: s.description,
      })),
    };
  }

  readSkill(ctx: TenantContext, skillId: string): { cacheControl: "private, no-store"; skill: McpSkillRecord } {
    this.assertCanConnect(ctx);
    const found = this.skills.find(
      (s) =>
        s.id === skillId &&
        s.status === "approved" &&
        (s.scope === "shared" || (s.scope === "company" && s.companyId === ctx.companyId)),
    );
    if (!found) {
      throw new Error(`SKILL_NOT_FOUND_OR_FORBIDDEN: ${skillId}`);
    }
    return {
      cacheControl: "private, no-store",
      skill: found,
    };
  }
}
