import type { TenantContext } from "../auth/tenant.ts";

/**
 * Step 37: Metered Billing & Server-Side Paid Check (Stripe Test Mode Pattern).
 * - Charges ONLY per accepted result (owner/reviewer approved monthly close).
 * - Unique `resultKey` (`${companyId}:${period}`) prevents double-charging even if Stripe idempotency expires.
 * - Upheld disputes mark the result `credited` and never re-bill.
 * - Unpaid companies can READ their existing books, but cannot start new paid work (API, MCP, or Workflow).
 * - Payment ALWAYS happens on our own web plans/checkout page — NEVER inside chat.
 */
export type PlanTier = "unpaid" | "starter" | "growth";

export interface CompanyBillingState {
  companyId: string;
  stripeCustomerId: string;
  plan: PlanTier;
  active: boolean;
  monthlyLimitEntries: number;
}

export interface AcceptedBillingResult {
  resultKey: string; // `${companyId}:${period}`
  companyId: string;
  period: string;
  acceptedBy: string;
  amountMinor: number;
  currency: "USD";
  status: "accepted" | "disputed" | "credited";
  stripeIdempotencyKey: string;
}

export const PLANS_PAGE_URL = "https://ledgerdesk.example/plans";

export class BillingService {
  private companies = new Map<string, CompanyBillingState>();
  private results = new Map<string, AcceptedBillingResult>();

  setCompanyPlan(state: CompanyBillingState): void {
    this.companies.set(state.companyId, state);
  }

  getCompanyPlan(companyId: string): CompanyBillingState {
    return (
      this.companies.get(companyId) ?? {
        companyId,
        stripeCustomerId: `cus_unpaid_${companyId}`,
        plan: "unpaid",
        active: false,
        monthlyLimitEntries: 0,
      }
    );
  }

  /**
   * Server-side paid check called on every API call, MCP write/start, and Workflow trigger.
   * Unpaid companies may read, but cannot start new paid work.
   */
  assertPaidForWork(ctx: TenantContext): void {
    const plan = this.getCompanyPlan(ctx.companyId);
    if (!plan.active || plan.plan === "unpaid") {
      throw new Error(
        `PAYMENT_REQUIRED: company "${ctx.companyId}" has no active plan. View plans at ${PLANS_PAGE_URL}`,
      );
    }
  }

  /**
   * Reports an accepted result for metered billing.
   * Rejected/unapproved results must NEVER call this; repeated calls for same resultKey charge once.
   */
  recordAcceptedResult(
    ctx: TenantContext,
    period: string,
    accepted: boolean,
    amountMinor = 14900,
  ): { charged: boolean; reason: string; record?: AcceptedBillingResult } {
    if (!accepted) {
      return { charged: false, reason: "REJECTED_RESULT_NOT_CHARGED" };
    }
    const resultKey = `${ctx.companyId}:${period}`;
    const existing = this.results.get(resultKey);
    if (existing) {
      return { charged: false, reason: "IDEMPOTENT_ALREADY_CHARGED", record: existing };
    }
    const record: AcceptedBillingResult = {
      resultKey,
      companyId: ctx.companyId,
      period,
      acceptedBy: ctx.userId,
      amountMinor,
      currency: "USD",
      status: "accepted",
      stripeIdempotencyKey: `idem_${resultKey}`,
    };
    this.results.set(resultKey, record);
    return { charged: true, reason: "METERED_TO_STRIPE", record };
  }

  disputeAndCredit(ctx: TenantContext, period: string, upheld: boolean): AcceptedBillingResult {
    const resultKey = `${ctx.companyId}:${period}`;
    const existing = this.results.get(resultKey);
    if (!existing) {
      throw new Error(`NO_RESULT_FOR_PERIOD: ${resultKey}`);
    }
    if (upheld) {
      existing.status = "credited";
    } else {
      existing.status = "disputed";
    }
    return existing;
  }

  listCompanyInvoiceLines(ctx: TenantContext): AcceptedBillingResult[] {
    return [...this.results.values()].filter((r) => r.companyId === ctx.companyId);
  }
}
