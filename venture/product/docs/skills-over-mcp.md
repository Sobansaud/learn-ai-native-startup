# Skills over MCP Plan — Ledger Desk (`venture/product/docs/skills-over-mcp.md`)

## Two Kinds of Skills
1. **Shared Skill (`ledger-desk-monthly-close`):** How Ledger Desk prepares a month for close (KSoR rules 01–20 summary, WD5 cutoff, human-approval gate). Approved by domain expert; public to all active paying companies.
2. **Per-Company Skill (`company-bookkeeping-rules`):** Built from each company's own Neon settings (chart of accounts, approval threshold, owner rules like "van fuel is business"). Stored per `company_id` under Forced RLS.
   - **Approval:** Draft versions are NEVER served. Company owner approves each new version, logged in `AuditLogStore`.
   - **Private Caching:** Every caller-specific skill list/read returns `Cache-Control: private, no-store` so shared CDNs/proxies never leak one company's skill to another.
   - **Connection Allowlist:** Company owner sets which roles (`owner`, `reviewer`) may connect over MCP; enforced at sign-in.
