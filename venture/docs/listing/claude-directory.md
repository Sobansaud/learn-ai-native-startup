# Claude Connectors Directory Listing Package (`venture/docs/listing/claude-directory.md`)

**Rules Read Date:** 2026-12-31 ([Anthropic Connectors Directory FAQ](https://support.claude.com/en/articles/11596036-anthropic-connectors-directory-faq))

- **Name:** Ledger Desk
- **Tagline:** AI-assisted bookkeeping & month-end close for independent retail shops.
- **Remote MCP URL:** `https://ledger-desk-staging.cyber-plain.workers.dev/mcp`
- **Privacy & Subprocessors:** Links to `venture/docs/security/security-page.md` and `venture/docs/security/subprocessors.md`.
- **Reviewer Test Account (Synthetic Only):** `demo_owner` @ `demo_bakery` (Corner Loaf Bakery — synthetic Dec 2026 entries totaling `-$493.05 USD`).
- **Reviewer Test Steps:**
  1. Run `list_transactions` and `ask_books` (`period: "2026-12"`).
  2. Run `search_documents` ("Can I expense my phone bill?").
  3. Run `approve_close` (`period: "2026-12"`) — verify confirmation prompt appears before locking.
- **Screenshots:** `step-21-your-product-as-an-mcp-connector/claude.png`, `step-22-your-first-mcp-app/claude.png`, `step-23-long-work-in-the-chat/claude.png`.
