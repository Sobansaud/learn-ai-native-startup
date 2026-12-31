# Cross-Client Matrix & Test Plan — Ledger Desk (`venture/product/docs/client-matrix.md`)

Checked against MCP Extensions Client Matrix (2026-12-31).

| Capability | Claude Web | Claude Desktop | ChatGPT | Server Fallback |
| --- | --- | --- | --- | --- |
| Remote MCP (`/mcp` JSON-RPC) | Supported | Supported | Supported | Standard `createStatelessMcpHandler` |
| MCP Apps (`ui://` screens) | Partial (text fallback used on `list_transactions`) | Supported | Supported (rendered rich card) | Complete text summary in `content[0].text` |
| Long-Work Tasks (`task_id`) | Supported (status polling) | Supported | Supported | `get_task_status` tool |
| Events / Notifications | Supported | Supported | Unconfirmed | Status board + `get_close_status` |
| Sealed Confirmations / Elicitation | Two-call / text confirmation | Supported | Supported (confirmation card) | HMAC-SHA256 `confirmationToken` + two-call confirm |
| Skills over MCP Extension | Unconfirmed (plugin fallback) | Supported via Plugin / Extension | Partial (tool descriptions + plugin) | Shipped in `venture/plugin/` (Step 40) |

## Manual Pre-Release Pass
1. **ChatGPT (Desktop & Mobile width):** Connect `https://ledger-desk-staging.cyber-plain.workers.dev/mcp`, run `list_transactions` + `ask_books`, open review UI, test `approve_close` confirmation card.
2. **Claude Web / Desktop:** Connect custom connector, run `list_transactions` + `ask_books`, verify text fallback when UI isn't rendered, verify `approve_close` asks confirmation first.
3. **Text-Only Client:** Verify every screen tool returns full actionable text without requiring UI rendering.
