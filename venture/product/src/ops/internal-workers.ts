import type { TenantContext } from "../auth/tenant.ts";

/**
 * Step 46: Internal Operations Workers (registered under Ledger Desk's own internal tenant).
 * Strictly enforces role contracts & human escalation paths — never issues credits or mutates production plans autonomously.
 */
export interface InternalWorkerContract {
  workerId: "support_triage" | "renewal_tracker";
  internalCompanyId: "ledger_desk_internal";
  allowedAutonomous: string[];
  mustEscalate: string[];
  escalateToRole: "ops_lead" | "founder";
  slaHours: number;
}

export const INTERNAL_WORKER_CONTRACTS: Record<string, InternalWorkerContract> = {
  support_triage: {
    workerId: "support_triage",
    internalCompanyId: "ledger_desk_internal",
    allowedAutonomous: ["answer_faq_from_docs", "check_close_status", "classify_severity"],
    mustEscalate: ["issue_credit", "unlock_closed_period", "sev0_cross_tenant"],
    escalateToRole: "ops_lead",
    slaHours: 4,
  },
  renewal_tracker: {
    workerId: "renewal_tracker",
    internalCompanyId: "ledger_desk_internal",
    allowedAutonomous: ["compile_day25_report", "draft_renewal_reminder"],
    mustEscalate: ["custom_discount", "terminate_contract"],
    escalateToRole: "founder",
    slaHours: 24,
  },
};

export function executeInternalWorkerAction(
  ctx: TenantContext,
  workerId: "support_triage" | "renewal_tracker",
  action: string,
): { executed: boolean; escalatedTo?: string; slaHours?: number } {
  if (ctx.companyId !== "ledger_desk_internal") {
    throw new Error("INTERNAL_TENANT_ONLY: external tenants cannot invoke internal ops workers");
  }
  const contract = INTERNAL_WORKER_CONTRACTS[workerId]!;
  if (contract.allowedAutonomous.includes(action)) {
    return { executed: true };
  }
  if (contract.mustEscalate.includes(action)) {
    return {
      executed: false,
      escalatedTo: contract.escalateToRole,
      slaHours: contract.slaHours,
    };
  }
  throw new Error(`UNCONTRACTED_ACTION: "${action}" not permitted for ${workerId}`);
}
