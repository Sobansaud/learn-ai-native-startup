# Customer Integration Audit (`venture/docs/integration-audit.md`)

- **Accountant Webhook (`month_close_ready`):** Signed HMAC webhook notifies external bookkeeper when WD5 close enters `waiting_review`.
- **QuickBooks Online Adapter (`src/dsor/qbo-adapter.ts`):** Customers keep existing COA/books in QBO while Ledger Desk executes DSoR controls and audit trail.
- **Switching Cost:** Historical `case_records`, `dsor_audit` provenance, shop-specific `SkillsOverMcp` rules, and `memory` lessons on Neon.
