# Step 01 — Your Founder Workspace (`NOTES.md`)

**Done when:** `venture/` skeleton exists with `CLAUDE.md`, `AGENTS.md`, `decision-log.md`, `founder-bio.md`, and `evidence/.gitkeep`, and I review and commit the diff myself.

## What Was Built

- `venture/CLAUDE.md` — Ledger Desk standing instructions (under 50 lines, three AI roles, privacy/secrets/no-commit rules).
- `venture/AGENTS.md` — one-line pointer telling Codex to read and follow `venture/CLAUDE.md`.
- `venture/docs/decision-log.md` — decision log table recording Step 01–10 decisions honestly with options and `who decided`.
- `venture/founder-bio.md` — one-page founder bio with honest gaps.
- `venture/evidence/.gitkeep` — empty anonymized evidence directory ready for Step 11+.

## Permissions (Least Access)

- **Allowed without asking:** read files, edit files, run local offline tests.
- **Requires approval:** delete files, install packages, deploy to cloud, run live paid API calls.
- **Never allowed for AI:** `git commit`, `git push`, approving KSoR rules, committing secrets or PII.

## Dr. Gilsdorf Grades (`venture/founder-bio.md`)

- **Round 1 — 8.2/10:** Clear role and venture, but lacked explicit gaps. *Change:* Added "What I Have Not Done Yet".
- **Round 2 — 9.1/10:** Specific and honest; tightened working principles.
- **Round 3 — 9.5/10:** Zero invented achievements; clearly separates capabilities from unverified traction.

## What I Would Do Differently

Next time, complete the live 10-question co-founder interview interactively before finalizing `founder-bio.md`.

## Practice Questions

- **Score:** 2 of 11 right (18%) — completed by founder on `practice/step-01.html`
- **By exam domain:**
  - 1. The AI-Native Founder's Toolkit: 2 of 10
  - 5. Trust: Security, Compliance and Honest Evidence: 0 of 1
- **Missed questions:** Q1, Q2, Q3, Q5, Q7, Q8, Q9, Q10, Q11

## Manual Actions Remaining

- [ ] Answer the 11 Step 01 practice questions on your own and record your score above.
- [ ] Review the diff in GitHub Desktop, commit as `step-01: founder workspace`, tag `step-01-done`, and push.

## Reflection

- **What I learned:** A single `CLAUDE.md` referenced by `AGENTS.md` keeps Claude Code and Codex aligned without drift.
- **What was hard and how I got past it:** Keeping the bio honest about what hasn't been built yet; fixed by listing unverified gaps explicitly.
- **What I will learn next on my own:** How the agent loop works under the hood in TypeScript (Step 2).
