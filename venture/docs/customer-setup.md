# Customer Setup, Admin Approval & Update Guide (`venture/docs/customer-setup.md`)

Walked through with synthetic company `demo_bakery` (Corner Loaf Bakery):
1. **Install:**
   - *Claude Desktop / Code:* Install `venture/plugin/` (version `1.0.0`) or add custom connector URL `https://ledger-desk-staging.cyber-plain.workers.dev/mcp`.
   - *ChatGPT:* Add MCP app via Settings -> Connectors -> `https://ledger-desk-staging.cyber-plain.workers.dev/mcp`.
2. **Organization Admin Approval:**
   - Company owner opens Admin -> Connected Apps, reviews `security-page.md` & `subprocessors.md`, and sets allowed roles (`owner`, `reviewer`) in `SkillsOverMcpServer.setAllowedConnectRoles()`.
3. **First Job & Paid Check:**
   - Unpaid companies can read existing books (`list_transactions`, `ask_books`); starting `MonthlyClose` returns `https://ledgerdesk.example/plans`. Once active, closes run seamlessly.
4. **Updates:**
   - Server tools, KSoR rules, and `ui://` screens update immediately on our server (`ledger-desk-staging`); plugin skill/command updates bump `plugin.json` version + `CHANGELOG.md`.
