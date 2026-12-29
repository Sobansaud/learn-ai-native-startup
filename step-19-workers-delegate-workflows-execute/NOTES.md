# Step 19 — Workers Delegate, Workflows Execute (`NOTES.md`)

**Done when:** `MonthlyClose` Workflow (`src/workflow/monthly-close.ts`), append-only SSoR case file (`src/ssor/case-file.ts`), signed web-event deduplication, `WorkerCoordinator` (budget, locks, stop switch), and SQL schema (`0002_core_tables.sql`) pass all handoff tests.

## What Was Built

- `venture/product/src/workflow/monthly-close.ts` — stable process ID `company:<companyId>:close:<yyyy-mm>` (starting twice creates once), HMAC-signed webhook verification + dedup, cross-tenant event refusal, `WorkerCoordinator` with budget, locks, and stop switch.
- `venture/product/src/ssor/case-file.ts` — `matters` + append-only `case_records` with two timestamps (`trueAt`, `recordedAt`), server-assigned `origin` (`observed` / `confirmed` / `reported` / `inferred`), superseding records, and full matter resumption with zero chat history.
- `venture/product/migrations/0002_core_tables.sql` — Postgres forced-RLS tables (`matters`, `case_records`, `dsor_audit`, `outbox`, `member_phone_links`).

## Gilsdorf Grades

- **Workflow & SSoR — 9.4/10:** Handoff tests prove idempotent process start, signature enforcement, stop-switch safety, and chat-less worker resumption.

## What I Would Do Differently

Capture `workflow.png` from Cloudflare Dashboard after running one full `MonthlyClose` instance on the dev branch.

## Practice Questions

- **Score:** 2 of 12 right (17%) — completed by founder on `practice/step-19.html`
- **By exam domain:**
  - 4. Building Universal AI Applications: 2 of 12
- **Missed questions:** Q1, Q2, Q4, Q5, Q6, Q7, Q8, Q9, Q10, Q11

## Manual Actions Remaining

- [ ] Run one full `MonthlyClose` process on Cloudflare dev + Neon dev branch and save the Workflow step history screenshot as `step-19-workers-delegate-workflows-execute/workflow.png`.
- [ ] Answer Step 19 practice questions on your own and record score above.
- [ ] Commit, tag `step-19-done`, and push.

## Reflection

- **What I learned:** Durable Objects handle stateful conversations; Workflows guarantee ordered multi-step execution; SSoR lets any new worker resume a matter without chat history.
- **What was hard and how I got past it:** Separating server-assigned `origin` from user claims so an email is always `reported` data and never an instruction.
- **What I will learn next on my own:** Better Auth organizations, tenant isolation, and WhatsApp channel linking (Step 20).
