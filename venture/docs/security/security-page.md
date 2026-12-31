# Security & Data Protection — Ledger Desk (`venture/docs/security/security-page.md`)

- **Tenant Separation:** Every company's books, documents, embeddings, and placeholder mappings carry `company_id` enforced by PostgreSQL **Forced Row-Level Security (RLS)** on Neon. Every API, MCP, and WhatsApp request resolves identity and role live from the database.
- **Encryption:** TLS 1.3 in transit; AES-256 at rest on Cloudflare and Neon.
- **Measured Privacy Layer (Not Anonymization):** Before customer messages or receipt text are sent to external model providers for categorization or indexing, our **Privacy Filter** (`openai/privacy-filter` + format rules) masks personal names, phone numbers, emails, and account numbers. On our 105-text synthetic benchmark it achieved **100% recall** (`broad` mode); however, it is a measured defense-in-depth layer, **not anonymization or a guarantee**, and can miss uncommon regional names.
- **Retention & Deletion:** Placeholder mappings expire after **72 hours**. AI Gateway logs expire after **7 days**. Companies can request full deletion (`delete-company`), which erases mutable records, vector passages, and Durable Object state, and strips personal fields from append-only audit records.
- **Status & Incident Reporting:** Live service status is published at [status.md](status.md). Report security issues to `security@ledgerdesk.example`.
