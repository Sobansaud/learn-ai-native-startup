# Personal Data Flows — Ledger Desk (`venture/product/docs/personal-data-flows.md`)

Every path where customer text leaves our control or is stored beyond a single request.

| Flow | Worker / Surface | Data Classes Allowed | Personal Data Carried | Destination Needs PII? | Chosen Action | Operating Point | Reason |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Receipt & message categorization | Standalone Worker (`CategorizeWorker`) -> Model | `confidential` (no unrestricted PII) | Staff names, phone numbers, bank account numbers | No (needs vendor/category/amount only) | `mask` | `broad` (high recall) + regex | Model only needs category signals; names/phones/accounts are masked before leaving Worker |
| Payee & bank-line close posting | `MonthlyClose` Workflow -> `DsorDoor` | `restricted` (DB only) | Real payee name, bank account ID | Yes (ledger entry needs real payee) | `mask_and_restore` | `broad` + regex | Model sees `[PRIVATE_PERSON_1]`; `DsorDoor` restores real payee from Neon `customer_payees` table |
| MCP `ask_books` / `list_transactions` | Remote `/mcp` -> Host AI App | `confidential` | Supplier names, amounts, dates | Yes (owner/accountant reading own books) | `pass` | `n/a` | Authenticated owner/reviewer requesting their own company's ledger over TLS |
| Application Logs & OTel Traces | Worker, DO, Workflow, MCP | `public` / `metadata` | Must carry zero customer text | No | `refuse` (strip all body text) | `n/a` | Logs carry `{ correlationId, companyId, tool, durationMs }` only; canary suite fails on any PII |
| Cloudflare AI Gateway Logs | AI Gateway | `confidential` | Model prompt/response | No | `mask` (upstream) + 7-day TTL | `broad` | Upstream worker masks PII before Gateway; Gateway metadata retention capped at 7 days |
| WhatsApp Webhook Inbound | `WhatsAppChannel` | `confidential` | Sender phone, message text | Phone needed for `member_phone_links` lookup only | `mask` before worker | `broad` + regex | Phone hashed/resolved to `userId` in tenant module; message text masked before worker loop |
| Golden / Eval Datasets | `venture/product/evals/` | `synthetic` | None allowed | No | `refuse` (synthetic only) | `n/a` | Only synthetic names/businesses permitted; `toolkit/privacy-check.ts` blocks real PII |
| Search Index (`passages`) | `search_documents` ingest | `confidential` | Policy text, occasional staff names | No | `mask` | `precise` | Masks personal names/phones/accounts before embedding so vectors never encode PII |
| Worker Memory (Step 43+) | `case_records` / memory | `confidential` | Learned rules, episodes | No | `mask` | `broad` | De-identified before saving; `SSoR` stores `payee_id`, never raw PII |

## Placeholder Mapping Retention Policy
- **Table:** `privacy_placeholders` (Neon Postgres, forced RLS on `company_id`).
- **Retention:** **72 hours** after job/close completion (or immediately on `delete-company` / `delete-conversation`).
- **Cleanup:** Scheduled daily cron job (`runRetentionCleanup`) deletes expired mappings and logs only counts.
- **Fail-Closed Rule:** If the Privacy Filter container is unreachable or errors, flows marked `mask`, `mask_and_restore`, or `refuse` **fail closed** (return `PRIVACY_FILTER_UNAVAILABLE` and queue for retry / human review) — never send unfiltered text to a model.
