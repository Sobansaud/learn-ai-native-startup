# Step 20 — The Customer Door (`NOTES.md`)

**Staging URL:** https://ledger-desk-staging.cyber-plain.workers.dev
**Defence 3 Video Link:** https://drive.google.com/file/d/1YjaiurC9AVTWplPb2AJTGJB8jJVDjNh0/view?usp=sharing
**Done when:** Tenant module (`src/auth/tenant.ts`), role checks (`ROLE_PERMISSIONS`), WhatsApp webhook channel (`src/channels/whatsapp.ts`), `/api/v1/...` entrypoint (`src/index.ts`), and all cross-tenant tests pass.

## What Was Built

- `venture/product/src/auth/tenant.ts` — `resolveTenantContext()` resolves user, company, and role from verified session + live DB membership check; refuses any mismatched `claimedCompanyId` and immediately blocks removed members.
- `venture/product/src/channels/whatsapp.ts` — HMAC `X-Hub-Signature-256` verification, message deduplication, unlinked-number invite-only response, chat-reply approval refusal, and `record_expense` execution through the DSoR door.
- `venture/product/src/index.ts` — `/api/v1/transactions`, `/api/v1/expenses`, `/api/v1/close/start`.
- `venture/product/test/run-all.ts` — all 11 product tests passing (including cross-tenant & WhatsApp isolation).

## Three Break Attempts (Test Suite Verified)

1. **Claim `company_b` in request body while signed in as `company_a`:** Refused with `CROSS_TENANT_REFUSED`.
2. **Removed member using existing session:** Refused immediately with `MEMBERSHIP_REVOKED`.
3. **Attempt to approve close via WhatsApp text (`"approve close"`):** Refused with `APPROVAL_VIA_CHAT_REFUSED`.

## Gilsdorf Grades

- **Security & Isolation — 9.5/10:** Role checks enforced in code on every tool/workflow; tenant context never comes from model or input.

## What I Would Do Differently

Connect a free Meta WhatsApp Cloud API test number in staging when deploying Step 21's MCP connector.

## Practice Questions

- **Score:** 2 of 10 right (20%) — completed by founder on `practice/step-20.html`
- **By exam domain:**
  - 4. Building Universal AI Applications: 2 of 9
  - 5. Trust: Security, Compliance and Honest Evidence: 0 of 1
- **Missed questions:** Q2, Q3, Q5, Q6, Q7, Q8, Q9, Q10

## Manual Actions Remaining

- [ ] Configure `BETTER_AUTH_SECRET`, `WHATSAPP_APP_SECRET`, and `APPROVAL_SIGNING_SECRET` in `.dev.vars` (local) and Worker secrets (staging) before live deploy.
- [ ] Perform 3 live browser/API break attempts against deployed staging and confirm all 3 fail.
- [ ] Answer Step 20 practice questions on your own and record score above.
- [ ] Commit, tag `step-20-done`, and push.

## Reflection

- **What I learned:** Live DB membership re-checks on every request and blocking chat-based approvals close the two most common multi-tenant SaaS holes.
- **What was hard and how I got past it:** Designing WhatsApp number linking so a phone can never spoof another company; fixed with verified `PhoneLink` + `resolveTenantContext`.
- **What I will learn next on my own:** Exposing the exact same tool registry as an MCP connector for Claude and ChatGPT (Step 21).
