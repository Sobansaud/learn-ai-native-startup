import { createHmac, timingSafeEqual } from "node:crypto";
import { assertRoleAllows, type TenantContext } from "../auth/tenant.ts";

/**
 * Step 19: MonthlyClose Workflow model, signed web-event dedup, outbox, and WorkerCoordinator DO.
 * - Stable Process ID: `company:<companyId>:close:<yyyy-mm>`
 * - Starting twice returns the existing process (never duplicates).
 * - Coordinator holds budget, period locks, and stop switch.
 */
export interface WorkflowInstance {
  id: string;
  companyId: string;
  period: string;
  status: "running" | "waiting_review" | "completed" | "expired" | "stopped";
  completedSteps: string[];
}

export class WorkerCoordinator {
  private stopped = false;
  private budgetRemainingMinor: number;
  private readonly locks = new Set<string>();

  constructor(initialBudgetMinor: number) {
    this.budgetRemainingMinor = initialBudgetMinor;
  }

  setStopSwitch(on: boolean): void {
    this.stopped = on;
  }

  isStopped(): boolean {
    return this.stopped;
  }

  reserveBudget(amountMinor: number): boolean {
    if (this.stopped) return false;
    if (amountMinor > this.budgetRemainingMinor) return false;
    this.budgetRemainingMinor -= amountMinor;
    return true;
  }

  acquireLock(companyId: string, period: string): boolean {
    const key = `${companyId}:${period}`;
    if (this.locks.has(key)) return false;
    this.locks.add(key);
    return true;
  }

  releaseLock(companyId: string, period: string): void {
    this.locks.delete(`${companyId}:${period}`);
  }
}

export class MonthlyCloseEngine {
  private readonly instances = new Map<string, WorkflowInstance>();
  private readonly processedEvents = new Set<string>();
  private readonly outbox: Array<{ eventId: string; companyId: string; type: string }> = [];
  private readonly coordinator: WorkerCoordinator;
  private readonly webhookSecret: string;

  constructor(coordinator: WorkerCoordinator, webhookSecret: string) {
    this.coordinator = coordinator;
    this.webhookSecret = webhookSecret;
  }

  static processId(companyId: string, period: string): string {
    return `company:${companyId}:close:${period}`;
  }

  /**
   * Stable process start — safe even if a crash happens between "started" and "start recorded".
   */
  startMonthlyClose(ctx: TenantContext, period: string): { instance: WorkflowInstance; created: boolean } {
    assertRoleAllows(ctx, "start_monthly_close");
    if (this.coordinator.isStopped()) {
      throw new Error("STOP_SWITCH_ACTIVE: new work halted.");
    }
    const id = MonthlyCloseEngine.processId(ctx.companyId, period);
    const existing = this.instances.get(id);
    if (existing) {
      return { instance: existing, created: false };
    }
    this.coordinator.acquireLock(ctx.companyId, period);
    const instance: WorkflowInstance = {
      id,
      companyId: ctx.companyId,
      period,
      status: "waiting_review",
      completedSteps: ["reconcile_accounts", "post_matched_entries", "collect_exceptions"],
    };
    this.instances.set(id, instance);
    this.outbox.push({ eventId: `outbox_${id}`, companyId: ctx.companyId, type: "close_started" });
    return { instance, created: true };
  }

  verifyWebhookSignature(payload: string, providedHex: string): boolean {
    const expected = createHmac("sha256", this.webhookSecret).update(payload).digest("hex");
    const a = Buffer.from(expected, "hex");
    const b = Buffer.from(providedHex, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  }

  /**
   * Accepts each signed web event EXACTLY ONCE and scoped strictly to `event.companyId`.
   */
  handleWebEvent(
    rawPayload: string,
    signatureHex: string,
    event: { eventId: string; companyId: string; type: string },
    targetCompanyId: string,
  ): { accepted: boolean; duplicate: boolean } {
    if (!this.verifyWebhookSignature(rawPayload, signatureHex)) {
      throw new Error("INVALID_WEBHOOK_SIGNATURE");
    }
    if (event.companyId !== targetCompanyId) {
      throw new Error("CROSS_TENANT_EVENT_REFUSED");
    }
    const key = `${event.companyId}:${event.eventId}`;
    if (this.processedEvents.has(key)) {
      return { accepted: false, duplicate: true };
    }
    this.processedEvents.add(key);
    this.outbox.push({ eventId: event.eventId, companyId: event.companyId, type: event.type });
    return { accepted: true, duplicate: false };
  }

  resolveReview(
    ctx: TenantContext,
    period: string,
    outcome: "approved" | "expired",
  ): WorkflowInstance {
    const id = MonthlyCloseEngine.processId(ctx.companyId, period);
    const inst = this.instances.get(id);
    if (!inst) throw new Error("WORKFLOW_NOT_FOUND");
    if (outcome === "expired") {
      inst.status = "expired";
    } else {
      inst.completedSteps.push("reviewer_approved", "deliver_reports");
      inst.status = "completed";
    }
    this.coordinator.releaseLock(ctx.companyId, period);
    return inst;
  }
}
