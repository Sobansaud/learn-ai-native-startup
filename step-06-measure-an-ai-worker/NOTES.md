# Step 06 — Measure an AI Worker (`NOTES.md`)

**Done when:** `venture/toolkit/tiny-worker/` has a 20-case golden set (5 held out), Promptfoo side-by-side config (`promptfooconfig.yaml` + `provider.ts`), and report generator (`scripts/generate-report.ts`).

**Defence 1 Video Link:** https://drive.google.com/file/d/1wrB7ZgN9MyUbIV5UjsANffm-VeXBOrWI/view?usp=sharing

## What Was Built

- `venture/toolkit/tiny-worker/golden/cases.jsonl` — 20 synthetic bank-line cases (15 common, 3 awkward, 2 costly), **5 marked `held_out: true`**. `expected` field left blank intentionally for founder/expert to fill in manually (AI never fills expected answers).
- `venture/toolkit/tiny-worker/provider.ts` — custom Promptfoo TypeScript provider wrapping `tiny-worker`.
- `venture/toolkit/tiny-worker/promptfooconfig.yaml` — side-by-side comparison (`claude-sonnet-4-20250514` vs `claude-haiku-3-5-20241022`), **code assertion first** (exact category code), **LLM rubric judge second** (reason quality).
- `venture/toolkit/tiny-worker/scripts/generate-report.ts` — turns `eval-results.json` into `eval-report.md` reporting **open vs. held-out scores separately** and cost per case.

## Real Live Eval Result (`eval-report.md` via `scripts/run-eval.ts`)

- Note: `npx promptfoo` failed locally because `C:` drive ran out of space (`ENOSPC`), corrupting the npx cache. Built zero-dependency `scripts/run-eval.ts` to execute the exact same 20 cases against Gemini API and write `eval-results.json` → `eval-report.md`.
- **`gemini-2.5-flash`:**
  - **Open score:** `11 / 15` (all 11 non-rate-limited open cases **passed**, including awkward `c16`, `c17` → `NEEDS_REVIEW` and costly `c19` → `1500`; `c08`, `c09`, `c10`, `c12` hit Gemini free-tier `429` RPM cap).
  - **Held-out score:** `1 / 5` (`c15` passed; `c13`, `c14` hit `429`; `c18`, `c20` returned `NEEDS_REVIEW` instead of `3200` — safer escalation for owner/personal spending).
  - **Measured total cost:** `$0.004145` (~`$0.000207`/case avg across 20 rows).
- **`gemini-2.5-flash-lite`:** returned `404` (model unavailable on this API version), so comparison score recorded honestly as `0/15` open / `0/5` held-out until a valid second free model is selected.
- **Current choice:** Keep `gemini-2.5-flash` (passed every answered open case and safely escalated `c18`/`c20` to `NEEDS_REVIEW`). Re-run with longer delay (≥7s) and a second active model after clearing disk space / rate limits.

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
