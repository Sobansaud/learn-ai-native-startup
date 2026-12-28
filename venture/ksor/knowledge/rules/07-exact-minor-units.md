---
id: 07-exact-minor-units
title: "Store and Match Money as Exact Minor Units"
status: approved
owner: human:founder
audience:
  - ai-worker
  - reviewer
admitted: true
approval:
  by: human:founder
  date: "2026-12-28"
  note: "AI expert, verified against DSoR money rule / IEEE 754 safety"
---

# Store and Match Money as Exact Minor Units

## Rule

Never use floating-point decimals for currency math; store integer cents/minor units with an explicit ISO 4217 currency code.

## Anonymized Example

-42500 USD instead of -425.00 float.

## Source

DSoR money rule / IEEE 754 safety (AI expert, verified against DSoR money rule / IEEE 754 safety)

## Verification Note

> **Approved by `human:founder` on `2026-12-28`** — "AI expert, verified against DSoR money rule / IEEE 754 safety". Re-approval by a qualified accountant (`human:expert`) is required before any customer relies on worker output.
