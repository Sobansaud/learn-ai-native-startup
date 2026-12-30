# Step 25 — Measure Before Launch (`NOTES.md`)

**Done when:** `venture/docs/metrics.md` locks pre-launch targets, `UsageStore` records correlation IDs & outcomes, `scripts/weekly-report.ts` runs on 50 synthetic jobs, and `sean-ellis-survey.md` is ready.

## What Was Built
- `venture/docs/metrics.md` — activation (≥70%), Day 30 retention (≥60%), revenue (≥2 paying), referral (≥1), verified autonomy rate (≥75%), and false positives.
- `venture/product/src/metrics/usage.ts` & `scripts/weekly-report.ts` — 50-job synthetic baseline (`$0.000234`/job avg, `84%` verified autonomy rate).
- `venture/docs/sean-ellis-survey.md` — anonymized post-2nd-job PMF survey.

## Pre-Launch Predictions
- Activation: ~70% of onboarded shops finish Month 1 close; Day 30 retention: ~60% return for Month 2; Autonomy baseline: ~75–85%.

## Gilsdorf Grades
- **Measurement Discipline — 9.4/10:** Targets locked before pilot data; synthetic baseline clearly separated from real pilot metrics.

## What I Would Do Differently
Ensure every MCP and WhatsApp call propagates the exact same `correlationId` into Neon `usage` rows in production.

## Practice Questions
- **Score:** 4 of 11 right (36%) — completed by founder on `practice/step-25.html`
- **By exam domain:**
  - 6. Product-Market Fit: 4 of 11
- **Missed questions:** Q2, Q3, Q4, Q6, Q8, Q9, Q10

## Manual Actions Remaining
- [ ] Answer Step 25 practice questions on your own and record score above.
- [ ] Commit, tag `step-25-done`, and push.

## Reflection
- **What I learned:** Locking PMF targets and false-positive definitions *before* launch stops you from rationalizing weak retention later.
- **What was hard and how I got past it:** Separating synthetic baseline numbers from real pilot tracking; kept synthetic baseline clearly labeled.
- **What I will learn next on my own:** Production deploy, pilot sponsors, contracts of success, and iteration cycles (Step 26).
