# Review Contract — Version 1 (Ledger Desk)

**Status:** Signed by `human:founder` as **interim version 1** (no customer relies on worker output under this signature).
**Required before customer reliance:** Must be reviewed, edited, and signed by a qualified accountant/CPA (`human:expert`), a contracted qualified reviewer, or the customer's own accountant during the first pilot.

## Scope

Applies to every monthly close package prepared by Ledger Desk's AI Worker for an independent retailer (1–3 outlets).

## 1. Pass-or-Fail Checks (Hard Gates — Any Fail Blocks Delivery)

- [ ] **Bank reconciliation ties to zero:** Ending ledger balance equals bank statement ending balance (every cent accounted for).
- [ ] **No unreviewed personal expenses in P&L:** All owner withdrawals, family travel, or personal card items are coded to `3200 Owner's Drawings` or flagged.
- [ ] **Capital purchases separated:** Items above capitalization threshold with useful life >1 year are flagged as Fixed Assets (`1500`), not expensed in full.
- [ ] **Currency & duplicates checked:** Foreign-currency lines and duplicate bank imports are flagged, never silently posted.
- [ ] **Missing receipts above threshold flagged:** Unexplained items >$75 without receipt/memo appear on the exception list.
- [ ] **KSoR citation present:** Every judgmental classification references an admitted KSoR rule ID and version.

## 2. Judgment Checks (Reviewer Discretion)

- Reasonableness of month-over-month expense swings (>25% variance explained).
- Accrual/cutoff accuracy for major supplier invoices near month-end.
- Clarity of the one-page plain-English cash & exception summary for the shop owner.

## 3. Rejection & Escalation

If any hard gate fails or the reviewer doubts a treatment:
1. Status is set to **`REJECTED — HOLD`**. The package does **not** go to the customer.
2. Each issue is logged with its transaction ID and reason.
3. The worker or founder corrects the draft; the reviewer re-checks before signing.

## 4. Signature

- **Interim signature (process owner only):** `human:founder` — Date: `2026-12-28`
- **Qualified professional sign-off (REQUIRED before any customer relies on output):** `________________ (role: qualified accountant/CPA)` — Date: `____-__-__`
