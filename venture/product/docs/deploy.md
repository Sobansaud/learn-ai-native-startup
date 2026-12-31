# Deploy Checklist — Ledger Desk (`venture/product/docs/deploy.md`)

## Environments
- **Staging:** `ledger-desk-staging` → Neon `dev` branch
- **Production:** `ledger-desk-prod` → Neon `production` branch

## Pre-Deploy Gate (Must All Pass)
1. `npm test` (unit, DSoR contract, SSoR, Workflow, MCP, Screen, Long-Work, Red-Team, Cross-Tenant, Privacy, Search, Security, Billing, GenUI, Skills-over-MCP, Plugin suites)
2. `npm run build:screens`
3. Confirm `.dev.vars` is NOT staged in Git (`git status`), and run `node --experimental-strip-types ../toolkit/privacy-check.ts`.
4. **Security Docs Currency Check (Step 33):** Confirm whether the release changes subprocessors, data flows, or retention, and update `venture/docs/security/{security-page,subprocessors,questionnaire}.md` before tagging.
5. Verify secrets are set via `cf workers secrets update` (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `APPROVAL_SIGNING_SECRET`, `WEBHOOK_HMAC_SECRET`, `WHATSAPP_APP_SECRET`, `GEMINI_API_KEY`, `STRIPE_SECRET_KEY`).
6. Apply SQL migrations on a Neon branch first before `production`.
7. Deploy with human approval: `npx cf deploy`.
