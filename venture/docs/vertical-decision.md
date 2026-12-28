# Vertical Decision — Ledger Desk (Draft for Step 15 Idea Gate)

## 1. The Body of Work (One Sentence)

Ledger Desk keeps the bookkeeping ledger reconciled every week and closes the monthly books (profit & loss, balance sheet, and exception list) by the fifth working day of each month for independent retail shops with one to three outlets.

## 2. The Eight Tests (Scored 0, 1, or 2)

| # | Test | Score | Evidence / Open Question |
| --- | --- | --- | --- |
| 1 | One body of work, not an industry | **2** | Specific recurring deliverable: weekly bank categorization/reconciliation + monthly close by WD5, excluding payroll, tax filing, and audit. |
| 2 | Recurs often enough to matter | **2** | Every single month (12×/year) with weekly reconciliation touches; late closes cause recurring cash-flow surprises. |
| 3 | Costs buyer real time or money today | **1** | Hypothesis: owners spend 6–10 hrs/month or pay $300–$800/month for part-time bookkeepers. **Open question (Step 12):** measure actual hours and invoices from 10+ owners. |
| 4 | Budget holder can say yes without a committee | **2** | Independent 1–3 shop owners sign directly; no enterprise procurement committee. |
| 5 | Reach at least 20 buyers in a month | **1** | Plan: local retail districts, trade associations, and owner communities. **Open question (Step 11–12):** prove 20+ contacted and 10+ interviewed. |
| 6 | Output can be checked and signed by a person | **2** | Reconciled bank balance equals statement ending balance; every exception/journal entry is auditable by a qualified accountant. |
| 7 | Can get the data with rights to use it | **1** | Shops can export bank CSV/OFX and receipts; API access depends on accounting tool. **Open question (Step 12):** confirm owners will share anonymized/pilot exports under DPA. |
| 8 | Committed domain expert on the team | **1** | Using **AI-expert route** for now (`human:founder` verifies rules against primary sources). Named route to signature: recruit a qualified accountant/CPA or customer's own accountant before any customer relies on output. |

**Total:** 12 / 16 (no zero scores; Test 8 passes at 1 via documented AI-expert route).

## 3. Beachhead

**Chosen beachhead:** Independent retail shops with **1–3 physical outlets** (e.g., bakeries, specialty grocery, hardware, apparel) that currently rely on spreadsheets, a tired owner at midnight, or a part-time bookkeeper.

**Why we can reach and win them first:**
- Owners are directly reachable in person and online without gatekeepers.
- Transaction volume (150–600 bank lines/month) fits an AI Worker + human review cleanly.
- They care about *books closed on time with no surprises*, not learning accounting software.

## 4. Work or Software?

**Decision: Sell finished work (outcome-as-a-service).**
- **Customer buys:** "Your monthly books reconciled and closed by working day 5, reviewed by a qualified accountant, with a plain-English cash & exception summary."
- **Pricing:** Fixed monthly fee per outlet (to be tested in Step 13), not per-seat software access.
- **Why:** Small shop owners hate doing bookkeeping themselves; selling software still leaves them the work.
- **What would change my mind:** If Step 12 interviews show >70% of owners prefer doing it themselves with a cheaper AI copilot, or if accountant review minutes per client make margin unviable below market pricing.

## 5. Claude's Case Against (Strongest Objection)

> *"Bookkeeping is a crowded, low-margin commodity. Owners already trust QuickBooks Online, Xero, or a local bookkeeper who knows their taxes. You don't have a CPA on the team yet, and one missed tax rule or personal-expense error kills trust immediately."*

**Honest answer:** True risk. We do not compete on general accounting software or tax advice — we sell a narrow, on-time monthly close with transparent exception flags and mandatory qualified human sign-off before anything is filed or relied on. Step 12 will directly test whether owners are dissatisfied enough with their current alternative to switch.

## 6. Entry Route — PPP Strategy (Piggyback Protocol Pivot)

| PPP Question | Answer | Evidence |
| --- | --- | --- |
| 1. **API maturity** | **Mixed / Yes for leaders** | QuickBooks Online and Xero have mature read/write REST APIs; many beachhead shops still use spreadsheets/CSV. |
| 2. **Marketplace presence** | **Yes** | Intuit QuickBooks App Store and Xero App Store have active SMB buyers. |
| 3. **Fragmentation** | **Yes** | Shops span QuickBooks, Xero, Wave, spreadsheets, and local ledgers with no shared data contract. |
| 4. **AI applicability** | **Yes** | Categorization, bank-line matching, and close checklists are recurring and checkable. |

**Chosen route: Native first (MVP), then piggyback.**
- Build MVP on our own Neon ledger (`native-neon` adapter behind the DSoR port) with CSV/export import so vendor app reviews and sandboxes do not block our first pilot (Step 26).
- In Step 45, add our first external adapter (QuickBooks Online or Xero) behind the same DSoR contract so customers can keep their books where they already live.
