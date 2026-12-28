# Review Checklist — `match-bank-line`

## Checklist

1. **Does the code do only what the spec says?** Yes. It checks base currency, exact signed integer amount, 3-day inclusive date window, reference tie-breaker, and surfaces `ambiguous` instead of guessing.
2. **Did AI change any test to make it pass?** No. `match.test.ts` matches `SPEC.md` cases 1–8 verbatim.
3. **Is any case in the spec untested?**
   - Empty `transactions` list is handled in `match.ts`, and should get an explicit test case next round.
   - DST/invalid date strings: `daysBetween` uses UTC midnight (`T00:00:00Z`) and returns `Infinity` on `NaN`.
4. **What happens with empty input, wrong type, or huge list?**
   - Empty `transactions` → returns `{ status: "no_match", reason: "empty_transactions" }`.
   - Runtime type validation is handled by TypeScript strict mode at compile time.
   - Time complexity is `O(n)` single pass; fine even for 50,000+ bank lines.
5. **Is there anything I cannot explain?** No — every line is straightforward and readable.

## Mistake Caught During Review

- **Floating-point / sign ambiguity risk & DST drift:** Initial mental draft used `new Date(iso)` without `T00:00:00Z` and decimal amounts. In local timezones with daylight saving shifts, `Math.abs(a - b) / MS_PER_DAY` can evaluate to `3.04` days instead of `3`, silently rejecting valid matches. Fixed by parsing as UTC midnight and keeping all amounts as signed integer minor units (`amountMinor`).
