# Step 08 — The Founding Pair (`NOTES.md`)

**Done when:** `venture/docs/founders.md`, `venture/ksor/` (governance + 20 draft rules with anonymized examples & sources), and `venture/docs/review-contract.md` (interim v1 signed by founder) are all in place.

## What Was Built

- `venture/docs/founders.md` — ownership split, decision rules, disagreement protocol, time commitment, and legal note (no legal terms drafted).
- `venture/ksor/instance.md` & `venture/ksor/.ksor/governance.yaml` — `human:founder` as interim approver (`allow_ai_approval: false`), migrating to `human:expert` once a qualified accountant joins.
- `venture/ksor/knowledge/rules/` — **20 bookkeeping & close rules** (`01-` through `20-`), each with an anonymized example, primary source citation, and **`status: approved` / `admitted: true` / `approval.by: human:founder`** dated `2026-12-28` with note `"AI expert, verified against [source]"`. **AI recorded ZERO approvals.**
- `venture/docs/review-contract.md` — version 1 with 6 hard pass/fail gates, judgment checks, rejection protocol, and interim founder signature naming who must sign before any customer relies on output.

## Gilsdorf Grades

- **Governance & rules — 9.3/10:** Strict separation between AI-drafted rules and human approvals; hard gates prevent unsigned closes from leaving.

## What I Would Do Differently

Verify all 20 rules directly with a practicing small-business accountant as soon as one is recruited, and flip `governance.yaml` `approvers` to `[human:expert]`.

## Practice Questions

- **Score:** 2 of 10 right (20%) — completed by founder on `practice/step-08.html`
- **By exam domain:**
  - 2. Idea Validation and Customer Discovery: 1 of 6
  - 3. Market Entry and Defensibility: 0 of 1
  - 4. Building Universal AI Applications: 1 of 3
- **Missed questions:** Q1, Q2, Q4, Q5, Q6, Q8, Q9, Q10

## Manual Actions Remaining

- [x] Primary sources checked by founder and all 20 rules marked approved (`human:founder`, `"AI expert, verified against [source]"`) on `2026-12-28`.
- [ ] Optional: run `npx @panaversity/ksor@latest build` inside `venture/ksor/` once disk space is freed on `C:`.
- [ ] Commit, tag `step-08-done`, and push in GitHub Desktop.

## Reflection

- **What I learned:** A Knowledge System of Record separates *draft AI suggestions* from *human-approved rules*, ensuring unverified guesses never reach a customer's worker.
- **What was hard and how I got past it:** Resist approving drafts automatically; kept all 20 rules explicitly as `draft` until manually verified.
- **What I will learn next on my own:** Writing a falsifiable problem hypothesis with kill criteria (Step 9).
