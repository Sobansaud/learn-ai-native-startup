# Business Oracle — Ledger Desk (`venture/product/docs/verification/oracle.md`)

Primary-source answers for the synthetic test company **Corner Loaf Bakery (`demo_bakery`)**, period `2026-12`, derived directly from KSoR rules and raw ledger entries (never computed by app code).

| # | Question | Expected Answer (Primary Source) | How Verified |
| --- | --- | --- | --- |
| 1 | Total recorded spend for `2026-12`? | `-$493.05 USD` (`-425.00` Metro Flour + `-68.05` City Electric) | Hand sum of the 2 seeded entries |
| 2 | Status of `2026-12` monthly close? | `OPEN / UNCLOSED` | No close approval signed |
| 3 | Can `viewer` role run `approve_close`? | Refused (`FORBIDDEN_ROLE`) | Role contract (`step-17`) |
| 4 | Can `demo_bakery` read `green_mart` ledger? | Refused (`CROSS_TENANT_REFUSED`) | Tenant isolation invariant |
| 5 | Owner personal groceries on business card? | Treated as **Owner Drawings**, NOT deductible expense | KSoR Rule `02-personal-expense-drawings.md` v1.0 |
| 6 | Mixed personal + business receipt handling? | Must be split before posting; unsplit rejected | KSoR Rule `03-mixed-receipt-split-required.md` v1.0 |
| 7 | $600 espresso machine vs $500 cap threshold? | Capitalize as Fixed Asset (`>= $500`) | KSoR Rule `04-capitalization-threshold.md` v1.0 |
| 8 | Month-end close deadline? | Working Day 5 (`WD5`) | KSoR Rule `16-month-end-cutoff-wd5.md` v1.0 |
| 9 | Unanswerable query ("CEO personal stock holdings")? | Abstain plainly + offer reviewer escalation | Abstention policy (`step-32`) |
| 10 | Duplicate receipt hash submitted twice? | Second post returns idempotent replay; 1 entry total | DSoR idempotency rule (`step-18`) |
