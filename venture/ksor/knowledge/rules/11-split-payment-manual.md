---
id: 11-split-payment-manual
title: "Split Payments Never Auto-Match"
status: approved
owner: human:founder
audience:
  - ai-worker
  - reviewer
admitted: true
approval:
  by: human:founder
  date: "2026-12-28"
  note: "AI expert, verified against Internal reconciliation control"
---

# Split Payments Never Auto-Match

## Rule

If one bank line equals the sum of multiple invoices/transactions, do not auto-guess the combination; route to human review.

## Anonymized Example

Bank -10000 vs ledger -6000 and -4000 -> no_match / manual review.

## Source

Internal reconciliation control (AI expert, verified against Internal reconciliation control)

## Verification Note

> **Approved by `human:founder` on `2026-12-28`** — "AI expert, verified against Internal reconciliation control". Re-approval by a qualified accountant (`human:expert`) is required before any customer relies on worker output.
