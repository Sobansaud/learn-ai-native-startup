# Deploy Checklist — Ledger Desk (`venture/product/docs/deploy.md`)

## Environments
- **Staging:** `ledger-desk-staging` → Neon `dev` branch
- **Production:** `ledger-desk-prod` → Neon `production` branch

## Pre-Deploy Gate (Must All Pass)
1. `npm test` (unit, DSoR contract, SSoR, Workflow, MCP, Screen, Long-Work, Red-Team, Cross-Tenant suites)
2. `npm run build:screens`
3. Confirm `.dev.vars` is NOT staged in Git (`git status`).
4. Verify secrets are set via `cf workers secrets update` (`DATABASE_URL`, `BETTER_AUTH_SECRET`, `APPROVAL_SIGNING_SECRET`, `WEBHOOK_HMAC_SECRET`, `WHATSAPP_APP_SECRET`, `GEMINI_API_KEY`).
5. Apply SQL migrations on a Neon branch first before `production`.
6. Deploy with human approval: `npx cf deploy`.
