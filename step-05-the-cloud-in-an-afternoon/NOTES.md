# Step 05 — The Cloud in an Afternoon (`NOTES.md`)

**Done when:** `venture/toolkit/cloud-afternoon/` has the Worker config, Durable Object counter, Neon forced-RLS migration, isolation tests proving tenant walls, and `CLEANUP.md`.

## What Was Built

- `venture/toolkit/cloud-afternoon/cloudflare.config.ts` — `ledger-desk-toolkit` Worker config (`compatibilityDate: "2026-12-28"`) with SQLite Durable Object `CompanyCounter`.
- `venture/toolkit/cloud-afternoon/src/index.ts` — `/hello`, `/count/<company>`, and `/rows` routes + transaction-local `fetchTenantNotes()` using `set_config('app.company_id', $1, true)`.
- `venture/toolkit/cloud-afternoon/migrations/0001_notes_rls.sql` — `notes` table with `ENABLE` and `FORCE ROW LEVEL SECURITY`, `USING`/`WITH CHECK` policy, and `NOBYPASSRLS` Worker role.
- `venture/toolkit/cloud-afternoon/.dev.vars.example` — placeholder only (`.dev.vars` is git-ignored).
- `venture/toolkit/cloud-afternoon/test/rls.test.ts` — 4 Vitest tests proving A sees only A, A querying B sees nothing, no company sees nothing, and disabling `FORCE ROW LEVEL SECURITY` breaks isolation.
- `venture/toolkit/cloud-afternoon/CLEANUP.md` — manual cleanup table for Cloudflare & Neon resources.

## Billing Alert & Limits

- **Status:** Pending manual setup BEFORE first deploy (set Cloudflare `billing_usage_alert` and check Neon free-tier compute/storage limits).

## Gilsdorf Grades

- **Isolation design — 9.3/10:** Transaction-local `set_config(..., true)` + `FORCE ROW LEVEL SECURITY` + `NOBYPASSRLS` role, verified with a failure test showing what leaks without forced RLS.

## What I Would Do Differently

Deploy against a live Neon dev branch after running the offline tests, screenshot `/rows` as `cloud.png`, and delete all temporary resources right away.

## Practice Questions

- **Score:** 4 of 10 right (40%) — completed by founder on `practice/step-05.html`
- **By exam domain:**
  - 1. The AI-Native Founder's Toolkit: 1 of 2
  - 4. Building Universal AI Applications: 3 of 8
- **Missed questions:** Q2, Q3, Q4, Q5, Q7, Q10

## Evidence Status (`cloud.png`)

- `step-05-the-cloud-in-an-afternoon/cloud.png` added showing all 9 statements of `migrations/0001_notes_rls.sql` executing successfully in Neon SQL Editor (table creation, `ENABLE` & `FORCE ROW LEVEL SECURITY`, policy, `NOBYPASSRLS` role, grants, and 3 synthetic rows).
- **Note:** Step 05's checklist specifically asks for a screenshot of the deployed Worker's `/rows` route once deployed. Replace `cloud.png` with `/rows` if/when you deploy the Worker.

## Manual Actions Remaining

- [ ] Delete the temporary Neon table/branch when done (see `CLEANUP.md`).
- [ ] Commit, tag `step-05-done`, and push in GitHub Desktop.

## Reflection

- **What I learned:** Database-enforced `FORCE ROW LEVEL SECURITY` with transaction-local `set_config` prevents leaks even if a developer forgets a `WHERE` clause.
- **What was hard and how I got past it:** Keeping tests meaningful before cloud credentials exist; built a mock RLS simulator that proves tests fail when forced RLS is turned off.
- **What I will learn next on my own:** Golden sets, Promptfoo evals, and cost-per-job comparisons (Step 6).
