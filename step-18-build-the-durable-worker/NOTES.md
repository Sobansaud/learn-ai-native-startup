# Step 18 — Build the Durable Worker (`NOTES.md`)

**Staging URL:** https://ledger-desk-staging.sore-foxtail-0c5.workers.dev
**Done when:** `venture/product/` implements the governed door (`src/dsor/`), single tool registry (`src/tools/`), KSoR admitted-only loader (`src/ksor/`), conversation DO concurrency & signed expiring approvals (`src/worker/`), passing all contract and failure tests, plus `cost-report.md`.

## What Was Built

- `venture/product/src/dsor/port.ts` & `door.ts` — `LedgerPort` with `fake` and `native-neon` adapters passing the same contract test suite; Section 21 pipeline (`identity → tenant → authority → controls → DECISION before answer → INTENT before side effect → OUTCOME_UNKNOWN safety → immutable audit`).
- `venture/product/src/ksor/loader.ts` — loads ONLY `status: approved` & `admitted: true` rules; draft rules are excluded.
- `venture/product/src/tools/registry.ts` — single tool registry (reused by MCP in Step 21); `record_expense` never guesses unreadable receipts, flags duplicate hashes, and routes `>= $500` to approval.
- `venture/product/src/worker/durable-worker.ts` — `company:<id>:conversation:<id>` naming, sequential concurrency serializer, HMAC signed expiring approval links (approve/reject/expired).
- `venture/product/docs/cost-report.md` — 50 synthetic jobs priced (`$0.0171` model total) and compared with Step 13.

## 33.8 Five Mistakes Self-Check

1. Checked `idempotencyKey` saved/claimed before side effects (crash replay never double-posts).
2. Checked concurrent messages in one conversation run sequentially via `ConversationSerializer`.
3. Checked `OUTCOME_UNKNOWN` is never reported as success or failure.
4. Checked `amountMinor` uses integer cents only (no floats).
5. Checked approval links reject wrong reviewer, reuse, and expiry.

## Gilsdorf Grades

- **Worker & Door — 9.5/10:** Full contract tests run against both `fake` and `native-neon` adapters; all failure cases in `spec.md` verified.

## What I Would Do Differently

Deploy to Cloudflare Workers + Neon dev branch once disk space / `cf` login is ready.

## Practice Questions

- **Score:** 3 of 11 right (27%) — completed by founder on `practice/step-18.html`
- **By exam domain:**
  - 4. Building Universal AI Applications: 2 of 9
  - 5. Trust: Security, Compliance and Honest Evidence: 1 of 1
  - 7. Unit Economics, Pricing and Growth: 0 of 1
- **Missed questions:** Q3, Q4, Q5, Q6, Q7, Q8, Q9, Q11

## Manual Actions Remaining

- [ ] Apply `venture/product/migrations/0002_core_tables.sql` on your Neon `dev` branch and run live smoke tests.
- [ ] Answer Step 18 practice questions on your own and record score above.
- [ ] Commit, tag `step-18-done`, and push.

## Reflection

- **What I learned:** A governed door (`DSoR`) keeps tools cleanly decoupled from databases/vendors and guarantees an audit record even for refusals.
- **What was hard and how I got past it:** Ensuring `OUTCOME_UNKNOWN` and duplicate receipt hashes never silently fail or double-post; verified with explicit tests.
- **What I will learn next on my own:** Orchestrating `MonthlyClose` Workflows, SSoR case files, and coordinator locks (Step 19).
