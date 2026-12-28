# Step 03 — Code You Can Direct (`NOTES.md`)

**Done when:** `venture/toolkit/match-bank-line/` has `SPEC.md` (8 cases including awkward ones), `match.test.ts`, `match.ts` passing all tests untouched, and `REVIEW.md` documenting a real mistake caught.

## What Was Built

- `venture/toolkit/match-bank-line/SPEC.md` — exact types, rules, and 8 cases (exact match, 3-day window, 4-day reject, ambiguous tie, reference tie-breaker, split payment, refund sign, foreign currency).
- `venture/toolkit/match-bank-line/match.test.ts` — 8 Vitest tests matching `SPEC.md` verbatim.
- `venture/toolkit/match-bank-line/match.ts` — clean TypeScript implementation using UTC midnight date parsing and signed integer minor units (`amountMinor`).
- `venture/toolkit/match-bank-line/REVIEW.md` — full checklist review + mistake caught (DST timezone drift & floating-point money risk).

## Gilsdorf Grades

- **Spec & Review — 9.4/10:** Covers awkward cases (ties, splits, refunds, FX) and explicitly rejects guessing.

## What I Would Do Differently

Commit `SPEC.md` and the failing `match.test.ts` in a separate earlier commit before writing `match.ts` so Git history physically proves tests came first.

## Practice Questions

- **Score:** 0 of 10 right (0%) — completed by founder on `practice/step-03.html`
- **By exam domain:**
  - 1. The AI-Native Founder's Toolkit: 0 of 10
- **Missed questions:** Q1–Q10 (re-read Step 03 Key Concepts & Testing Targets before exam prep)

## Manual Actions Remaining

- [ ] Answer Step 03 practice questions on your own and record score above.
- [ ] Commit, tag `step-03-done`, and push in GitHub Desktop.

## Reflection

- **What I learned:** A clear spec with awkward boundary cases protects accounting accuracy far better than blindly trusting green AI-generated code.
- **What was hard and how I got past it:** Avoiding silent timezone/DST bugs in date differences; fixed by parsing ISO dates as UTC midnight.
- **What I will learn next on my own:** Packaging recurring founder and expert judgment into Agent Skills (Step 4).
