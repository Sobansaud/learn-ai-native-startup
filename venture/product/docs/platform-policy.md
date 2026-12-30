# Platform Policy — Ledger Desk (`venture/product/docs/platform-policy.md`)

## 1. Workers & Role Contracts

| Worker ID | Job | Allowed Tools | Allowed Data Classes |
| --- | --- | --- | --- |
| `categorizer-worker` | Routine bank-line categorization | `list_transactions`, `suggest_category` | `public`, `customer-financial` |
| `close-worker` | Monthly close orchestration & posting | `list_transactions`, `record_expense`, `post_entries`, `request_approval` | `public`, `customer-financial`, `personal` |
| `owner-qa-worker` | Owner exception Q&A & `ask_books` | `list_transactions`, `suggest_category` | `public`, `customer-financial` |

## 2. Data Classes & Allowed Models (AI Gateway Enforced)

| Data Class | Allowed Providers / Models | Forbidden |
| --- | --- | --- |
| `public` | Any registered model (`gemini-2.5-flash`, `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, `claude-sonnet-4`) | — |
| `customer-financial` | `gemini-2.5-flash`, `claude-sonnet-4`, `@cf/meta/llama-3.3-70b-instruct-fp8-fast` (Workers AI stays inside Cloudflare) | Unapproved third-party free endpoints |
| `personal` | `claude-sonnet-4`, `gemini-2.5-flash` (zero-retention API terms only) | Public/unvetted endpoints |

## 3. Public API Scopes & Webhooks

- **API keys:** Issued by `owner` only, stored as SHA-256 hash, shown once, revocable immediately, rate-limited per key.
- **Events:** `close.ready`, `close.waiting_for_you` (HMAC-SHA256 signed with stable `eventId` for consumer dedup).
