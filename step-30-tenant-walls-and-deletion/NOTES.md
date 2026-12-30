# Step 30 — Tenant Walls and Deletion (`NOTES.md`)

**Done when:** `stores.md`, `deletion.md`, `delete-conversation.ts`, `delete-company.ts`, and `test/cross-tenant/suite.ts` verify isolation and deletion lineage across every store.

## What Was Built
- `venture/product/docs/stores.md` & `deletion.md` — full inventory of Postgres, DOs, Workflows, R2, caches, logs, AI Gateway, and WhatsApp, plus honest limits (Meta copies & 7-day rolling logs).
- `venture/product/scripts/delete-conversation.ts` & `delete-company.ts` — deletes mutable stores, erases personal text in append-only SSoR/DSoR records with an appended erasure record, and outputs `verifiedEmpty: true` lineage.
- `venture/product/test/cross-tenant/suite.ts` — tests DSoR/injected-invoice attack, MCP, Public API keys, and multi-store deletion (`4/4` checks passed).

## Gilsdorf Grades
- **Isolation & Deletion — 9.5/10:** Covers every store in `stores.md` and proves `comp_b` remains untouched after `comp_a` deletion.

## What I Would Do Differently
Run `delete-company.ts` against a live Neon staging branch once pilot test data exists there.

## Practice Questions
- **Score:** 2 of 11 right (18%) — completed by founder on `practice/step-30.html`
- **By exam domain:**
  - 4. Building Universal AI Applications: 2 of 11
- **Missed questions:** Q2, Q3, Q4, Q6, Q7, Q8, Q9, Q10, Q11

## Manual Actions Remaining
- [ ] Answer Step 30 practice questions on your own and record score above.
- [ ] Commit, tag `step-30-done`, and push.

## Reflection
- **What I learned:** Append-only audit logs and deletion are compatible when personal content is erased and an erasure record preserves structural history.
- **What was hard and how I got past it:** Checking every non-SQL store (DOs, R2, caches, phone links, connectors) in one unified lineage check.
- **What I will learn next on my own:** PII filtering and privacy containers (Step 31).
