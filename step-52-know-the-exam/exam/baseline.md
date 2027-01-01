# Question Patterns & Baseline — Ledger Desk (`step-52-know-the-exam/exam/baseline.md`)

## Key PCSF-F Patterns Observed
1. **Company/Role from Sign-In, Never Input:** Always resolve tenant from verified session + DB re-check (`src/auth/tenant.ts`).
2. **Code Enforces Rules, Not Prompts:** Money math, paid checks, and role contracts live in TypeScript/DSoR (`src/dsor/door.ts`, `src/billing/stripe.ts`).
3. **Reconcile `OUTCOME_UNKNOWN`, Never Retry Blindly:** Look up by idempotency key or escalate to a human (`src/dsor/qbo-adapter.ts`).
4. **Signal = Action Costing Something:** Compliments are not validation; signed commitments/payments are (`step-12`, `step-15`).
5. **Price per Accepted Result:** Charge only after human approval, idempotently (`src/billing/stripe.ts`).

## Weakest Domains to Revise First (From Practice Scores Steps 1–40)
- **Domain 4 (Building Universal AI Applications — 52/125 weight):** Largest weight and lowest accuracy (~25–36% on Steps 18–23, 30, 32, 34, 38–40). **Priority #1.**
- **Domain 5 (Trust: Security, Compliance & Honest Evidence):** 0% on Step 11/12/20/21/24/31, 27% on Step 33. **Priority #2.**
- **Domain 7 (Unit Economics, Pricing & Growth):** 30% on Step 36, 10% on Step 37. **Priority #3.**

*Timed Diagnostic 1 (`diagnostic-1.md`): Pending your own 60-minute AI-free sitting via `exam/scorer/`.*
