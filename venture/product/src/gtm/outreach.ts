/**
 * Step 41: Scheduled Outreach & Follow-Up Pipeline.
 * - Holds ONLY anonymized prospect IDs & segments (zero names/emails/phones in Git).
 * - Enforces max 2 follow-ups and requires explicit human approval before any send.
 */
export interface AnonProspect {
  prospectId: string; // e.g. ACC-01
  segment: "accountant" | "retail_shop" | "service_biz";
  followUpsSent: number;
  status: "queued" | "drafted" | "approved" | "sent" | "replied";
}

export function draftOutreachBatch(prospects: AnonProspect[]): Array<{
  prospectId: string;
  draftSubject: string;
  approvedByFounder: boolean;
}> {
  return prospects
    .filter((p) => p.status === "queued" && p.followUpsSent < 2)
    .map((p) => ({
      prospectId: p.prospectId,
      draftSubject:
        p.segment === "accountant"
          ? "Close 3-shop retail clients by WD5 with signed audit trail"
          : "Automated monthly bookkeeping close with your approval",
      approvedByFounder: false, // Must be flipped by human before dispatch
    }));
}

export function dispatchApprovedBatch(
  batch: Array<{ prospectId: string; approvedByFounder: boolean }>,
): { sentCount: number; blockedCount: number } {
  let sentCount = 0;
  let blockedCount = 0;
  for (const item of batch) {
    if (item.approvedByFounder) sentCount++;
    else blockedCount++;
  }
  return { sentCount, blockedCount };
}
