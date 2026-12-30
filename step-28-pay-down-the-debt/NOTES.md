# Step 28 — Pay Down the Debt (`NOTES.md`)

**Done when:** `debt-audit.md` and `debt-plan.md` triage findings, Sprint 1 fixes + `0003_usage_and_platform.sql` are complete, and `.github/workflows/ci.yml` runs all tests on every push.

## What Was Built
- `venture/product/docs/debt-audit.md` & `debt-plan.md` — audited 5 concrete items across 10× load, triaged into Sprint 1 (`D1`, `D2`, `D4`), Sprint 2 (`D3`), and Acceptable Debt (`D5` `wrangler` dev-only advisories, revisit `2027-01-15`).
- `venture/product/migrations/0003_usage_and_platform.sql` — Sprint 1 forced-RLS schema for `usage`, `api_keys`, `company_connectors`.
- `.github/workflows/ci.yml` — runs cost-model tests, product suite, Steps 21–30 suite, and screen build on every push/PR.

## Gilsdorf Grades
- **Audit & CI — 9.3/10:** Blocking CI checks prevent new debt and cross-tenant regressions on `main`.

## What I Would Do Differently
Enable GitHub branch protection on `main` requiring the `Ledger Desk CI / verify` check to pass before merging PRs.

## Practice Questions
- **Score:** 2 of 10 right (20%) — completed by founder on `practice/step-28.html`
- **By exam domain:**
  - 1. The AI-Native Founder's Toolkit: 1 of 2
  - 4. Building Universal AI Applications: 1 of 8
- **Missed questions:** Q1, Q3, Q5, Q6, Q7, Q8, Q9, Q10

## Manual Actions Remaining
- [ ] In GitHub Repo → **Settings → Branches**, add branch protection on `main` requiring `verify` status check.
- [ ] Run `0003_usage_and_platform.sql` in Neon SQL Editor (same way as `0002_core_tables.sql`).
- [ ] Answer Step 28 practice questions on your own and record score above.
- [ ] Commit, tag `step-28-done`, and push.

## Reflection
- **What I learned:** Automated CI checks that block merges are the only scalable way to stop AI-generated debt from piling up.
- **What was hard and how I got past it:** Avoiding fixing everything at once; triaged into Sprint 1 vs Sprint 2 vs dated acceptable debt.
- **What I will learn next on my own:** Multi-worker control plane, AI Gateway model routing, public API, and open-weight trials (Step 29).
