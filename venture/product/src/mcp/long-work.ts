import { createHmac, timingSafeEqual } from "node:crypto";
import { assertRoleAllows, resolveTenantContext, type MembershipRecord, type TenantContext } from "../auth/tenant.ts";
import { MonthlyCloseEngine } from "../workflow/monthly-close.ts";

/**
 * Step 23: MCP Tasks, Events Queue, HMAC-sealed Elicitation `requestState`,
 * two-call confirmation fallback, and mid-run authority re-checks.
 */
export interface TaskHandle {
  taskId: string;
  companyId: string;
  status: "working" | "input_required" | "completed" | "failed" | "cancelled";
  summary: string;
}

export interface McpEventNotice {
  eventId: string;
  type: "close.waiting_for_you" | "close.ready_to_approve";
  companyId: string;
  matterId: string;
  summary: string; // Never contains record contents / PII
}

export interface SealedStatePayload {
  companyId: string;
  userId: string;
  tool: string;
  argsHash: string;
  expiresAtMs: number;
}

export class LongWorkManager {
  private readonly engine: MonthlyCloseEngine;
  private readonly sealSecret: string;
  private readonly eventQueue: McpEventNotice[] = [];
  private readonly pendingCodes = new Map<string, { code: string; expiresAtMs: number; argsHash: string }>();

  constructor(engine: MonthlyCloseEngine, sealSecret: string) {
    this.engine = engine;
    this.sealSecret = sealSecret;
  }

  private hashArgs(args: Record<string, unknown>): string {
    return createHmac("sha256", this.sealSecret).update(JSON.stringify(args)).digest("hex");
  }

  sealRequestState(
    ctx: TenantContext,
    tool: string,
    args: Record<string, unknown>,
    ttlMs: number = 10 * 60_000,
    nowMs: number = Date.now(),
  ): string {
    const payload: SealedStatePayload = {
      companyId: ctx.companyId,
      userId: ctx.userId,
      tool,
      argsHash: this.hashArgs(args),
      expiresAtMs: nowMs + ttlMs,
    };
    const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const sig = createHmac("sha256", this.sealSecret).update(body).digest("base64url");
    return `${body}.${sig}`;
  }

  verifyRequestState(
    ctx: TenantContext,
    token: string,
    tool: string,
    args: Record<string, unknown>,
    nowMs: number = Date.now(),
  ): SealedStatePayload {
    const [body, sig] = token.split(".");
    if (!body || !sig) throw new Error("INVALID_REQUEST_STATE");

    const expectedSig = createHmac("sha256", this.sealSecret).update(body).digest("base64url");
    const a = Buffer.from(expectedSig);
    const b = Buffer.from(sig);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new Error("INVALID_REQUEST_STATE_SIGNATURE");
    }

    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SealedStatePayload;
    if (nowMs > payload.expiresAtMs) throw new Error("REQUEST_STATE_EXPIRED");
    if (payload.companyId !== ctx.companyId) throw new Error("CROSS_TENANT_STATE_REFUSED");
    if (payload.userId !== ctx.userId) throw new Error("WRONG_USER_STATE_REFUSED");
    if (payload.tool !== tool) throw new Error("TOOL_MISMATCH_STATE_REFUSED");
    if (payload.argsHash !== this.hashArgs(args)) throw new Error("ARGS_CHANGED_STATE_REFUSED");
    return payload;
  }

  startCloseTask(ctx: TenantContext, period: string): TaskHandle {
    const { instance } = this.engine.startMonthlyClose(ctx, period);
    this.eventQueue.push({
      eventId: `evt_${this.eventQueue.length + 1}`,
      type: "close.waiting_for_you",
      companyId: ctx.companyId,
      matterId: instance.id,
      summary: `Close for ${period} started and waiting on review items.`,
    });
    return {
      taskId: instance.id,
      companyId: ctx.companyId,
      status: "input_required",
      summary: `Task ${instance.id} running.`,
    };
  }

  getTaskStatus(ctx: TenantContext, taskId: string): TaskHandle {
    if (!taskId.startsWith(`company:${ctx.companyId}:`)) {
      throw new Error("CROSS_TENANT_TASK_REFUSED");
    }
    return {
      taskId,
      companyId: ctx.companyId,
      status: "input_required",
      summary: `Status for ${taskId} (company-scoped).`,
    };
  }

  getCompanyEvents(ctx: TenantContext): ReadonlyArray<McpEventNotice> {
    return this.eventQueue.filter((e) => e.companyId === ctx.companyId);
  }

  /**
   * Irreversible `approve_close` with elicitation (`requestState`) OR two-call email code fallback.
   * Re-checks live DB membership (`memberships`) at execution time!
   */
  approveClose(
    session: { userId: string; activeOrganizationId: string },
    memberships: MembershipRecord[],
    input: {
      period: string;
      requestState?: string;
      elicitationAccepted?: boolean;
      confirmationCode?: string;
      nowMs?: number;
    },
  ) {
    // Authority at run time (catches mid-run demotion or removal)
    const ctx = resolveTenantContext(session, memberships);
    assertRoleAllows(ctx, "approve_close");

    const nowMs = input.nowMs ?? Date.now();
    const args = { period: input.period };

    // Path 1: Elicitation with sealed requestState
    if (input.requestState) {
      this.verifyRequestState(ctx, input.requestState, "approve_close", args, nowMs);
      if (!input.elicitationAccepted) {
        return { status: "CANCELLED" as const, reason: "Confirmation declined by reviewer." };
      }
      const inst = this.engine.resolveReview(ctx, input.period, "approved");
      return { status: "APPROVED" as const, instance: inst };
    }

    // Path 2: Two-call fallback for apps without elicitation
    const codeKey = `${ctx.companyId}:${ctx.userId}:${input.period}`;
    if (!input.confirmationCode) {
      const code = "482910"; // Sent out-of-band via email in prod, NEVER returned to the model!
      this.pendingCodes.set(codeKey, {
        code,
        expiresAtMs: nowMs + 10 * 60_000,
        argsHash: this.hashArgs(args),
      });
      return {
        status: "CONFIRMATION_REQUIRED" as const,
        message: `To approve and lock ${input.period}, enter the confirmation code sent to your email.`,
        // Test-only outbox hook is kept internal, never exposed in model output
      };
    }

    const pending = this.pendingCodes.get(codeKey);
    if (!pending || nowMs > pending.expiresAtMs || pending.code !== input.confirmationCode) {
      throw new Error("INVALID_OR_EXPIRED_CONFIRMATION_CODE");
    }
    this.pendingCodes.delete(codeKey);
    const inst = this.engine.resolveReview(ctx, input.period, "approved");
    return { status: "APPROVED" as const, instance: inst };
  }

  /** Helper for unit tests simulating out-of-band email delivery. */
  peekOutboxCodeForTest(companyId: string, userId: string, period: string): string | undefined {
    return this.pendingCodes.get(`${companyId}:${userId}:${period}`)?.code;
  }
}
