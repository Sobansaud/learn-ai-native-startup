---
id: 10-duplicate-detection
title: "Flag Potential Duplicate Bank Lines"
status: approved
owner: human:founder
audience:
  - ai-worker
  - reviewer
admitted: true
approval:
  by: human:founder
  date: "2026-12-28"
  note: "AI expert, verified against Internal control best practice"
---

# Flag Potential Duplicate Bank Lines

## Rule

Two bank lines with identical date, amount, and vendor within 3 days are flagged as possible duplicates before posting.

## Anonymized Example

Two identical $680.50 CITY ELECTRIC lines on same day -> Flag duplicate.

## Source

Internal control best practice (AI expert, verified against Internal control best practice)

## Verification Note

> **Approved by `human:founder` on `2026-12-28`** — "AI expert, verified against Internal control best practice". Re-approval by a qualified accountant (`human:expert`) is required before any customer relies on worker output.
