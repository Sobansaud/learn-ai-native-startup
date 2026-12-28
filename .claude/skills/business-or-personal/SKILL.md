---
name: business-or-personal
description: Classifies a small-business bank or card transaction as Business Expense, Owner's Drawing (personal), Capital Asset, or Needs Receipt/Review using explicit accounting rules. Use ONLY when categorizing transactions or checking whether an expense is business or personal. Do NOT use for interview debriefs, payroll calculations, or tax return filing.
---

# Business or Personal Expense Classification

Determine whether a small retailer's transaction is a deductible business expense, an owner's drawing (personal), a fixed asset, or requires a receipt and human review.

> **Status:** Drafted via AI-expert route. Each rule below is marked `draft: verify against [source]` until the founder verifies the primary source and a qualified accountant approves it before customer reliance.

## Rules

1. **Ordinary & necessary business purpose:** A cost is a business expense only if it is ordinary (common in the trade) and necessary (helpful and appropriate for the business). *(draft: verify against IRS Publication 535 / IRC §162, or local tax authority equivalent)*
2. **Personal spending = Owner's Drawings (Equity):** Personal meals, family travel, clothing, or household goods paid from the business account are NEVER business expenses; book to `3200 Owner's Drawings`. *(draft: verify against IRC §262 personal/living expenses rule)*
3. **Mixed-use transactions require split or receipt:** If a receipt mixes business supplies and personal items (e.g., grocery/hardware store), do not guess the split — mark `Needs Receipt/Review`. *(draft: verify against IRS Publication 583 recordkeeping requirements)*
4. **Capitalize long-lived equipment above threshold:** Equipment with useful life >1 year above the shop's capitalization threshold (e.g., commercial oven $14,500) is a Fixed Asset (`1500`), not an immediate repair expense. *(draft: verify against de minimis safe harbor, 26 CFR §1.263(a)-1(f))*
5. **No receipt above materiality threshold:** Unexplained marketplace or cash transactions above $75 without a receipt/memo are flagged `Needs Receipt/Review` before monthly close. *(draft: verify against IRS Notice / Rev. Proc. documentation threshold of $75 for non-lodging)*

## Five Worked Examples

| Bank Line | Classification | Rule Applied |
| --- | --- | --- |
| `METRO FLOUR SUPPLY 4,250.00 DR` (bakery) | Business Expense (`5100`) | Rule 1 — core ingredient |
| `ATM CASH WITHDRAWAL OWNER 1,200.00 DR` (no memo) | Owner's Drawings (`3200`) / Verify | Rule 2 & 5 — cash to owner |
| `HARDWARE DEPOT 185.00 DR` (paint + home coffee maker) | `Needs Receipt/Review` | Rule 3 — mixed business/personal |
| `HOBART COMMERCIAL OVEN 14,500.00 DR` | Fixed Asset (`1500`) | Rule 4 — capital equipment |
| `AMAZON MARKETPLACE 249.00 DR` (no receipt) | `Needs Receipt/Review` | Rule 5 — >$75 without receipt |

## Escalation

Never post a `Needs Receipt/Review` or `Owner's Drawings` item as a tax-deductible expense. Escalate to the reviewing accountant for sign-off.
