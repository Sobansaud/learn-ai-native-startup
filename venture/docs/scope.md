# MVP Scope & Evidence Rule — Ledger Desk

## What the MVP Does (First Complete Slice)

- Keeps books and executes **one monthly close** for independent retail shops (1–3 outlets) by working day 5.
- **Telling:** Owner records an expense in chat (e.g., WhatsApp or API) with a receipt photo/PDF → worker extracts exact minor units, flags duplicates/missing fields, escalates above threshold.
- **Closing:** `MonthlyClose` Workflow reconciles bank lines, waits for owner answers and qualified accountant approval via signed expiring link, and closes cleanly with audit trail.
- **Multi-tenant security:** Better Auth organizations (`owner`, `reviewer`, `viewer`), forced RLS, governed DSoR door (`native-neon` & `fake` adapters), append-only SSoR case file.

## What the MVP Deliberately Does NOT Do (Wait List)

1. **Payroll filing & tax returns** — high regulatory risk; requires licensed payroll/tax workflows.
2. **Multi-currency FX auto-revaluation** — flag for manual review only until 3+ pilots need FX.
3. **Live QuickBooks Online / Xero write-back** — waits for Step 45 external adapter (native Neon first).
4. **Inventory SKU-level tracking** — separate body of work from monthly close.
5. **Custom mobile native app** — WhatsApp + responsive signed links cover phone usage with zero app-store overhead.

## Evidence Rule (Before Adding Any Feature)

A new feature enters MVP scope **only if ≥3 pilot customers ask for it unprompted in writing/interviews** (or a legal/security requirement demands it).

### Feature Refused by Evidence Rule (Logged in `decision-log.md`)

- **Proposed feature:** Live POS inventory SKU sync inside the MVP.
- **Result:** **REFUSED** — `0 / 3` unprompted pilot requests exist. Logged for revisit after Step 27 PMF gate.
