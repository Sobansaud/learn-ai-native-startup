# Privacy Notice — Ledger Desk (Draft)

> **Legal Notice:** This plain-language draft is **not legal advice**. Have a qualified lawyer review it before real customer data arrives.

## What We Collect & Why
- **Bank exports & receipt images/PDFs:** Needed solely to categorize, reconcile, and prepare your monthly close.
- **Account & role records (email, role, linked WhatsApp number):** Used to verify who may view or approve your company's books.

## Where It Lives & Who Sees It
- **Storage:** Neon Postgres (with forced row-level security per company) and Cloudflare R2 (scoped by `org:<companyId>`).
- **AI model providers:** Transactions sent for categorization use configured API providers (e.g., Google Gemini / Anthropic under zero-data-retention API terms where enabled). No customer records are shared across companies or used to train our models.

## Retention & Deletion
- Retained during active engagement (and as required by applicable accounting law).
- Customers may request full conversation or company deletion at any time (`venture/product/docs/deletion.md`).
