# Step 17 — Architecture, Scope and CLAUDE.md (`NOTES.md`)

**Done when:** `venture/product/CLAUDE.md`, `venture/product/docs/architecture.md`, `venture/product/spec.md` (≥8 failure cases), `venture/docs/scope.md` (1 feature refused), `venture/docs/data-permission.md`, and session logs exist.

## What Was Built

- `venture/product/docs/architecture.md` — maps Ledger Desk across the 4 academy layers and 6 book layers (`channels`, `runtime`, `memory`, `KSoR`, `SSoR`, `DSoR`), marking each part `Slice` or `Later`.
- `venture/product/CLAUDE.md` — architectural guardrails, dependencies to avoid, trade-offs, and "never" list.
- `venture/docs/scope.md` — MVP boundaries, 5 deferred features, and evidence rule (refused **live POS inventory SKU sync** with `0/3` pilot requests).
- `venture/product/spec.md` — 10 mandatory failure cases written before implementation.
- `venture/docs/data-permission.md` + `venture/product/docs/sessions/template.md` + `log.md`.

## Gilsdorf Grades

- **Architecture & Scope — 9.4/10:** One shared tool core serves both standalone worker and future MCP connector; three governed records cleanly separated.

## What I Would Do Differently

Keep `CLAUDE.md` strictly under 120 lines by linking deeper details into `docs/architecture.md`.

## Practice Questions

- **Score:** 5 of 11 right (45%) — completed by founder on `practice/step-17.html`
- **By exam domain:**
  - 1. The AI-Native Founder's Toolkit: 1 of 1
  - 4. Building Universal AI Applications: 4 of 9
  - 5. Trust: Security, Compliance and Honest Evidence: 0 of 1
- **Missed questions:** Q1, Q5, Q8, Q9, Q10, Q11

## Manual Actions Remaining

- [ ] Collect redacted written data-permission replies from pilot customers in `venture/docs/data-permission.md` before processing real shop exports.
- [ ] Answer Step 17 practice questions on your own and record score above.
- [ ] Commit, tag `step-17-done`, and push.

## Reflection

- **What I learned:** Without an explicit evidence rule and `CLAUDE.md`, AI coding sessions happily build tempting features that delay launch.
- **What was hard and how I got past it:** Keeping KSoR, SSoR, and DSoR responsibilities distinct; mapped each to its own `src/` module.
- **What I will learn next on my own:** Building the durable worker and DSoR governed door (Step 18).
