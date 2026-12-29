# Step 13 — Price It Before You Build (`NOTES.md`)

**Done when:** `venture/toolkit/cost-model/` has `SPEC.md`, `model.ts`, and `model.test.ts` passing all tests, and `venture/docs/first-price.md` labels every input as `measured`, `quoted`, or `guessed`.

## What Was Built

- `venture/toolkit/cost-model/SPEC.md` — monthly close cost model spec & 4 required tests.
- `venture/toolkit/cost-model/model.ts` — token + runtime + human review cost engine + `runSensitivity()` (`0.5×` vs `2×`).
- `venture/toolkit/cost-model/model.test.ts` — **4/4 tests passing**: base breakdown = `$52.09` variable cost (`$0.09` model, `$2.00` runtime, `$50.00` review) vs `$350` price → `$297.91` Contribution I (~85.1%).
- `venture/docs/first-price.md` — sensitivity shows **human accountant review** (`$75` swing) dominates cost.

## Gilsdorf Grades

- **Cost model & honesty — 9.4/10:** Provenance labels (`measured`, `quoted`, `guessed`) are explicit; `monthlyPriceUsd` is honestly marked `guessed` until Step 12 interview quotes arrive.

## What I Would Do Differently

Replace `guessed` price and review minutes immediately after Step 12 quotes and timing a real accountant on one synthetic close.

## Practice Questions

- **Score:** 4 of 11 right (36%) — completed by founder on `practice/step-13.html`
- **By exam domain:**
  - 7. Unit Economics, Pricing and Growth: 4 of 11
- **Missed questions:** Q1, Q2, Q3, Q4, Q5, Q6, Q10

## Manual Actions Remaining

- [ ] Update `monthlyPriceUsd` in `model.ts` and `first-price.md` to `quoted` once Step 12 interviewees tell you what they pay today.
- [ ] Answer Step 13 practice questions on your own and record score above.
- [ ] Commit, tag `step-13-done`, and push.

## Reflection

- **What I learned:** Model tokens are less than 0.2% of variable cost — human review time decides whether an AI-native services firm makes money.
- **What was hard and how I got past it:** Not having real interview price quotes yet; labeled assumptions honestly as `guessed` and verified sensitivity math in tests.
- **What I will learn next on my own:** Testing the single core interaction with a throwaway prototype prop (Step 14).
