import { createHmac, timingSafeEqual } from "node:crypto";
import { resolveTenantContext, type MembershipRecord } from "../auth/tenant.ts";
import type { DsorDoor } from "../dsor/door.ts";
import type { LedgerPort } from "../dsor/port.ts";
import type { AdmittedKsorRule } from "../ksor/loader.ts";
import { runRecordExpenseTool } from "../tools/registry.ts";

/**
 * Step 20: WhatsApp Business Cloud API Channel Handler.
 * Rules enforced:
 *  1. Verify X-Hub-Signature-256 HMAC on every call.
 *  2. Deduplicate repeated webhook message IDs.
 *  3. Unlinked phone numbers get ONLY an invitation to sign up.
 *  4. Linked phone number acts strictly as that verified member (company + role from link).
 *  5. Message claiming another company is refused.
 *  6. Chat replies can NEVER grant an approval (signed link only).
 */
export interface PhoneLink {
  phoneE164: string;
  userId: string;
  companyId: string;
}

export class WhatsAppChannel {
  private readonly appSecret: string;
  private readonly seenMessageIds = new Set<string>();
  private readonly phoneLinks = new Map<string, PhoneLink>();

  constructor(appSecret: string) {
    this.appSecret = appSecret;
  }

  linkPhone(link: PhoneLink): void {
    this.phoneLinks.set(link.phoneE164, link);
  }

  verifySignature(rawBody: string, headerHex: string): boolean {
    const expected = createHmac("sha256", this.appSecret).update(rawBody).digest("hex");
    const a = Buffer.from(expected, "hex");
    const b = Buffer.from(headerHex, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  }

  async handleIncoming(
    rawBody: string,
    signatureHex: string,
    msg: {
      messageId: string;
      fromPhone: string;
      text: string;
      claimedCompanyId?: string;
      expense?: {
        supplier?: string;
        date?: string;
        amountMinor?: number;
        currency?: string;
        receiptHash?: string;
        unreadable?: boolean;
      };
    },
    memberships: MembershipRecord[],
    door: DsorDoor,
    port: LedgerPort,
    ksorRules: AdmittedKsorRule[],
  ) {
    if (!this.verifySignature(rawBody, signatureHex)) {
      throw new Error("INVALID_WHATSAPP_SIGNATURE");
    }
    if (this.seenMessageIds.has(msg.messageId)) {
      return { status: "DUPLICATE_IGNORED" as const };
    }
    this.seenMessageIds.add(msg.messageId);

    const link = this.phoneLinks.get(msg.fromPhone);
    if (!link) {
      return {
        status: "INVITE_SENT" as const,
        reply: "Your phone number is not linked to a Ledger Desk account. Please sign in to link it with a one-time code.",
      };
    }

    // Never allow a chat message to approve anything!
    if (/^\s*(approve|approved|yes approve)\b/i.test(msg.text)) {
      return {
        status: "APPROVAL_VIA_CHAT_REFUSED" as const,
        reply: "Approvals cannot be given by chat reply. Please use your signed approval link.",
      };
    }

    // Resolve verified tenant context (also refuses claimedCompanyId mismatch).
    const ctx = resolveTenantContext(
      { userId: link.userId, activeOrganizationId: link.companyId },
      memberships,
      msg.claimedCompanyId,
    );

    if (msg.expense) {
      return runRecordExpenseTool(ctx, door, port, ksorRules, {
        ...msg.expense,
        idempotencyKey: `wa_${msg.messageId}`,
      });
    }

    return { status: "MESSAGE_RECEIVED" as const, companyId: ctx.companyId, role: ctx.role };
  }
}
