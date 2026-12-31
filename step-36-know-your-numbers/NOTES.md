Done when: Monthly Contribution I & II statements run from usage rows, sensitivity runner tests key drivers, and `unit-economics.md` documents price floors, CAC, LTV, and payback.

Waiting on time: No full month of paying-customer usage bills has elapsed yet; all numbers in `venture/docs/unit-economics.md` are computed from synthetic staging rows + Step 13 cost model without estimating missing live days.

## What I Built
- `venture/product/reports/contribution.ts`: Computes Contribution I (revenue minus model calls, runtime including Step 31 Privacy Filter Container, and reviewer hours) and Contribution II (minus platform overhead), plus `reconcileWithBills()` (5% tolerance check).
- `venture/product/reports/sensitivity.ts`: Tests review time (-30% / +50%), model cost (-50%), and context length (2x).
- `venture/docs/unit-economics.md`: Shows human review time (`$22.50/shop`, >90% of direct cost) is the biggest line, 50%/70% price floors (`$49.50` and `$82.50`), and early CAC/LTV/payback calculations.

## Practice Questions
Practice: 3/10 (30%) on 2026-12-31
Missed: Domain 7 (Unit Economics, Pricing and Growth: 7/10 missed) — Q1, Q2, Q3, Q6, Q8, Q9, Q10

## Reflection
- Learned: Shaving 30% off accountant review time saves ~7x more per shop than halving AI model costs.
- Hardest part: Separating platform/R&D model spend from per-customer Contribution I costs cleanly.
- Next: Wire Stripe test-mode metered billing and server-side paid checks in Step 37.
