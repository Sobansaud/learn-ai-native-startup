Done when: `show_dashboard` renders approved parts from fixed query enums with server-side tenant data fetching, XSS escaping, accessibility attributes, text fallback, and 20-intent eval.

## What I Built
- `venture/product/docs/parts.md` & `src/screens/generative-ui.ts`: 5 approved parts (`status_board`, `comparison`, `trend`, `action_list`, `kpi_card`) + 5 fixed query enums, keyboard focus/ARIA support, phone-width CSS, links to Step 22 review screen, and complete text fallback.
- `venture/product/evals/intents.jsonl`: 20 customer intents (including 3 no-screen cases).
- Exposed live `show_dashboard` tool on `/mcp`.

## Practice Questions
Practice: 4/11 (36%) on 2026-12-31
Missed: Domain 4 (Building Universal AI Applications: 7/11 missed) — Q2, Q3, Q4, Q6, Q8, Q9, Q11

## Reflection
- Learned: Restricting the model to approved part names + fixed query enums keeps layout flexible while keeping data queries and permissions 100% on our server.
- Hardest part: Ensuring every interactive part degrades cleanly to a complete text answer for text-only hosts.
- Next: Serve shared and per-company skills over MCP in Step 39.
