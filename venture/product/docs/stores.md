# Data Stores & Tenant Keys — Ledger Desk (`venture/product/docs/stores.md`)

| Store | What It Holds | Tenant Key | How Deleted |
| --- | --- | --- | --- |
| Neon Postgres (`matters`, `case_records`, `dsor_audit`, `outbox`, `usage`, `api_keys`, `member_phone_links`, `company_connectors`) | Business records, usage, keys, phone links | `company_id` (forced RLS on every table) | `DELETE` for mutable tables; **personal content erased + erasure record appended** for append-only `case_records` / `dsor_audit` |
| Cloudflare Durable Objects (`ConversationWorker`, `ReviewDraftStore`) | Conversation turns & half-finished review drafts | `company:<companyId>:conversation:<id>` / `org:<orgId>:user:<userId>` | `state.storage.deleteAll()` per object |
| Cloudflare Workflows (`MonthlyClose`) | Process step history | `company:<companyId>:close:<yyyy-mm>` | Terminate active run + expire retained metadata |
| Cloudflare R2 | Receipt photos & PDFs | `org:<companyId>/receipts/<hash>` | List & delete all objects under `org:<companyId>/` prefix |
| Caches / Logs / AI Gateway | Cache entries & request metadata | `companyId` prefix (`cache:<companyId>:...`) | Purge prefix; Gateway logs auto-expire (7 days) |
| WhatsApp Business Platform | Message delivery copies on Meta servers | Linked phone (`member_phone_links`) | Unlink phone in Ledger Desk; Meta copies follow Meta retention terms |
