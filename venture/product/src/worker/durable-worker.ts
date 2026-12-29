import { createHmac, timingSafeEqual } from "node:crypto";
import type { TenantContext } from "../auth/tenant.ts";

/**
 * Step 18: Conversation Durable Object model + signed expiring approval links.
 * - One object name per conversation: `company:<companyId>:conversation:<conversationId>`
 * - Serializes concurrent messages inside one conversation so no race conditions occur.
 * - Hibernates cleanly while waiting for approve/reject/expiry.
 */
export interface ApprovalRecord {
  id: string;
  companyId: string;
  reviewerUserId: string;
  summary: string;
  expiresAtMs: number;
  status: "pending" | "approved" | "rejected" | "expired";
  signature: string;
  used: boolean;
}

export function makeConversationObjectName(companyId: string, conversationId: string): string {
  return `company:${companyId}:conversation:${conversationId}`;
}

export class ConversationSerializer {
  private readonly queues = new Map<string, Promise<unknown>>();

  /**
   * Ensures two messages arriving at once in the same conversation run strictly one after another.
   */
  async enqueue<T>(objectName: string, work: () => Promise<T>): Promise<T> {
    const prev = this.queues.get(objectName) ?? Promise.resolve();
    const next = prev.then(work, work);
    this.queues.set(objectName, next);
    try {
      return await next;
    } finally {
      if (this.queues.get(objectName) === next) {
        this.queues.delete(objectName);
      }
    }
  }
}

export class ApprovalService {
  private readonly approvals = new Map<string, ApprovalRecord>();
  private readonly secret: string;

  constructor(secret: string) {
    this.secret = secret;
  }

  private sign(id: string, companyId: string, reviewerUserId: string, expiresAtMs: number): string {
    return createHmac("sha256", this.secret)
      .update(`${id}|${companyId}|${reviewerUserId}|${expiresAtMs}`)
      .digest("hex");
  }

  createLink(
    ctx: TenantContext,
    reviewerUserId: string,
    summary: string,
    ttlMs: number,
    nowMs: number = Date.now(),
  ): ApprovalRecord {
    const id = `apr_${this.approvals.size + 1}`;
    const expiresAtMs = nowMs + ttlMs;
    const signature = this.sign(id, ctx.companyId, reviewerUserId, expiresAtMs);
    const rec: ApprovalRecord = {
      id,
      companyId: ctx.companyId,
      reviewerUserId,
      summary,
      expiresAtMs,
      status: "pending",
      signature,
      used: false,
    };
    this.approvals.set(id, rec);
    return rec;
  }

  decide(
    ctx: TenantContext,
    id: string,
    providedSignature: string,
    decision: "approved" | "rejected",
    nowMs: number = Date.now(),
  ): ApprovalRecord {
    const rec = this.approvals.get(id);
    if (!rec) throw new Error("APPROVAL_NOT_FOUND");
    if (rec.companyId !== ctx.companyId) throw new Error("CROSS_TENANT_APPROVAL_REFUSED");
    if (rec.reviewerUserId !== ctx.userId) throw new Error("WRONG_REVIEWER_REFUSED");
    if (ctx.role !== "reviewer" && ctx.role !== "owner") throw new Error("FORBIDDEN_ROLE");

    const expected = this.sign(rec.id, rec.companyId, rec.reviewerUserId, rec.expiresAtMs);
    const a = Buffer.from(expected, "hex");
    const b = Buffer.from(providedSignature, "hex");
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new Error("INVALID_APPROVAL_SIGNATURE");
    }

    if (rec.used) throw new Error("APPROVAL_ALREADY_USED");
    if (nowMs > rec.expiresAtMs) {
      rec.status = "expired";
      rec.used = true;
      throw new Error("APPROVAL_EXPIRED");
    }

    rec.status = decision;
    rec.used = true;
    return rec;
  }
}
