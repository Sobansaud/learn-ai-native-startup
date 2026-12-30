# MCP App Review Screen Design (`venture/product/docs/screens.md`)

## Screen: `review_open_questions` (`ui://ledger-desk/review-screen.html`)

- **Why a screen beats text:** Reviewing 5–20 unclear transactions with suggested categories, reasons, and accept/correct actions takes one glance + tap on a screen vs. slow back-and-forth text turns.
- **One screen, two faces:** The same React/HTML component renders inside Claude & ChatGPT (`@modelcontextprotocol/ext-apps` standard API) **and** behind the Step 20 signed approval link.
- **Text answer fallback:** Every call to `review_open_questions` ALSO returns a complete plain-text list of items, suggested categories, reasons, and exact commands (`answer_question`, `approve_close`) for text-only clients.
- **Draft survival:** In-progress accept/corrections save to a Durable Object keyed by verified `org:<orgId>:user:<userId>` (never from tool input), so a reviewer can switch between Claude, ChatGPT, and browser.
- **Hidden screen-only tool:** `screen_save_draft_item` is hidden from the model list (`modelVisible: false`) but **still checked** by `resolveTenantContext()` and `assertRoleAllows()` on every call.
- **Safety & budget:** Customer strings rendered strictly via `textContent` / escaped text (never `innerHTML` / script); follows host light/dark CSS variables; payload strictly capped at **≤ 60 KB**.
