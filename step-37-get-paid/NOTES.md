Done when: Metered billing charges only accepted closes idempotently, unpaid companies are blocked on the server (read-only allowed), disputes issue credits, and payment stays outside chat.

## What I Built
- `venture/product/src/billing/stripe.ts`: `BillingService` with unique `resultKey` (`companyId:period`), idempotent reporting, dispute/credit handling, and `assertPaidForWork()` returning our plans page URL (`https://ledgerdesk.example/plans`) — never in-chat card capture.
- `venture/docs/pricing.md`, `order-form.md`, `terms.md`, `renewal.md`, `payments-from-abroad.md` (covering Stripe via US/UK entity, Merchant of Record, and Wise/Payoneer options for Pakistan-based founders).

## Practice Questions
Practice: 1/10 (10%) on 2026-12-31
Missed: Domain 7 (Unit Economics, Pricing and Growth: 9/10 missed) — Q2, Q3, Q4, Q5, Q6, Q7, Q8, Q9, Q10

## Reflection
- Learned: Using `companyId:period` as our own DB primary key protects against double-billing even after Stripe's idempotency window expires.
- Hardest part: Ensuring unpaid companies still keep read-only access to historical books while blocking new closes across API, MCP, and Workflows.
- Next: Build Generative UI with approved parts in Step 38.
