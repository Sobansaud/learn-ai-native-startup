# Data Permission & Pilot Privacy — Ledger Desk

## What Data the Slice Touches

| Data Type | Why Needed | Where Stored | Who Can See | Retention |
| --- | --- | --- | --- | --- |
| Bank statement lines (CSV/OFX) | Match & reconcile monthly close | Neon Postgres (forced RLS, tenant-scoped) | Company `owner`/`reviewer`/`viewer` | Active engagement + deletion on request (Step 30) |
| Receipt photos / PDFs | Evidence for expense categorization | Cloudflare R2 under `company/<id>/receipts/` | Same company roles only | Active engagement + deletion on request |
| Account approvals & audit records | Compliance & immutable history | Neon append-only `dsor_audit` & `case_records` | Same company + authorized reviewer | Per contract & accounting law |
| Phone number link (WhatsApp) | Route chat messages to verified member | Neon `member_phone_links` | Tenant auth module only | Removed immediately when unlinked/deleted |

## Written Permission Request (Send to Pilot Customers)

> *"Before we begin our pilot, please reply in writing confirming that Ledger Desk may process your anonymized/pilot bank exports and receipt images solely to prepare your monthly close under our confidentiality terms. No customer records are ever shared with other companies or committed to code repositories, and you may request deletion at any time."*

## Redacted Pilot Replies

- **Pilot 01:** *(pending real pilot customer — do NOT invent)*
- **Pilot 02:** *(pending real pilot customer — do NOT invent)*
