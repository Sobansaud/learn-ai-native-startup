# Data Stores & Tenant Keys — Ledger Desk (`venture/product/docs/stores.md`)

| Store | What It Holds | Tenant Key | How Deleted |
| --- | --- | --- | --- |
| Neon Postgres (`matters`, `case_records`, `dsor_audit`, `outbox`, `usage`, `api_keys`, `member_phone_links`, `company_connectors`, `billing_results`) | Business records, usage, keys, phone links, billing | `company_id` (forced RLS on every table) | `DELETE` for mutable tables; **personal content erased + erasure record appended** for append-only `case_records` / `dsor_audit` |
| Neon Postgres (`privacy_placeholders`) | Step 31 temporary mask-and-restore mappings | `company_id` (forced RLS) | Auto-purged after **72 hours** (`purgeExpired`) + deleted on `delete-company` |
| Neon Postgres (`documents`, `passages`) | Customer policies & 1,024-dim `bge-m3` vectors | `company_id` (forced RLS) | `DELETE` on `documents` cascades to `passages` |
| Neon Postgres (`knowledge_passages`) | Read-only KSoR admitted rules (no customer data) | Global read-only | Re-published from `venture/ksor/` |
| Neon Postgres (`audit_logs`) | Sign-ins, role changes, exports, deletions, admin acts | `company_id` (forced RLS) | 13-month retention; personal identifiers scrubbed on erasure |
| Cloudflare Durable Objects (`ConversationWorker`, `ReviewDraftStore`) | Conversation turns & half-finished review drafts | `company:<companyId>:conversation:<id>` / `org:<orgId>:user:<userId>` | `state.storage.deleteAll()` per object |
| Cloudflare Workflows (`MonthlyClose`) | Process step history | `company:<companyId>:close:<yyyy-mm>` | Terminate active run + expire retained metadata |
| Cloudflare R2 | Receipt photos & PDFs | `org:<companyId>/receipts/<hash>` | List & delete all objects under `org:<companyId>/` prefix |
| Caches / Logs / AI Gateway | Cache entries & request metadata | `companyId` prefix (`cache:<companyId>:...`) | Purge prefix; Gateway logs auto-expire (7 days) |
| WhatsApp Business Platform | Message delivery copies on Meta servers | Linked phone (`member_phone_links`) | Unlink phone in Ledger Desk; Meta copies follow Meta retention terms |
