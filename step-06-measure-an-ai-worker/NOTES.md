# Step 06 — Measure an AI Worker (`NOTES.md`)

**Done when:** `venture/toolkit/tiny-worker/` has a 20-case golden set (5 held out), Promptfoo side-by-side config (`promptfooconfig.yaml` + `provider.ts`), and report generator (`scripts/generate-report.ts`).

**Defence 1 Video Link:** `[Add public screen-recording link here before tagging step-06-done]`

## What Was Built

- `venture/toolkit/tiny-worker/golden/cases.jsonl` — 20 synthetic bank-line cases (15 common, 3 awkward, 2 costly), **5 marked `held_out: true`**. `expected` field left blank intentionally for founder/expert to fill in manually (AI never fills expected answers).
- `venture/toolkit/tiny-worker/provider.ts` — custom Promptfoo TypeScript provider wrapping `tiny-worker`.
- `venture/toolkit/tiny-worker/promptfooconfig.yaml` — side-by-side comparison (`claude-sonnet-4-20250514` vs `claude-haiku-3-5-20241022`), **code assertion first** (exact category code), **LLM rubric judge second** (reason quality).
- `venture/toolkit/tiny-worker/scripts/generate-report.ts` — turns `eval-results.json` into `eval-report.md` reporting **open vs. held-out scores separately** and cost per case.

## Model Choice Bar (Pending Live Run)

- Decision rule logged in `decision-log.md`: choose the cheaper model **only if** it hits ≥90% accuracy on held-out cases and passes both costly cases (`c19`, `c20`).

## Gilsdorf Grades

- **Eval harness — 9.3/10:** Golden set properly leaves `expected` empty for human labeling, separates open vs. held-out cases, and uses code assertions before LLM judge.

## What I Would Do Differently

Verify current published token prices on Anthropic's pricing page the exact day of the live eval run before recording final unit costs.

## Practice Questions

- **Score:** 0 of 10 right (0%) — completed by founder on `practice/step-06.html`
- **By exam domain:**
  - 1. The AI-Native Founder's Toolkit: 0 of 10
- **Missed questions:** Q1–Q10 (re-read Golden Sets, Held-Out Cases, Code Checks vs Judge before exam prep)

## Manual Actions Remaining

- [ ] Fill in all 20 `"expected"` account codes in `venture/toolkit/tiny-worker/golden/cases.jsonl` yourself (with your expert once available).
- [ ] Run `npx promptfoo eval --output eval-results.json` and `npm run eval:report` inside `venture/toolkit/tiny-worker/` to generate `eval-report.md`.
- [ ] Verify token prices in `src/prices.ts` against https://platform.claude.com/docs/en/about-claude/pricing.
- [ ] Record **Defence 1** video (≤5 min) and paste link at the top of this file.
- [ ] Answer Step 06 practice questions on your own and record score above.
- [ ] Commit, tag `step-06-done`, and push in GitHub Desktop.

## Reflection

- **What I learned:** Tuning against the same 20 cases inflates scores; held-out cases and code-first checks keep measurements honest.
- **What was hard and how I got past it:** Avoiding letting AI fill in the golden-set answers; left `"expected"` blank with a guard check in `promptfooconfig.yaml`.
- **What I will learn next on my own:** Screening a vertical with eight evidence-backed tests (Step 7).
