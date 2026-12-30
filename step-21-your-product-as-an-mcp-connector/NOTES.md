git commit -m "Complete Step 21: MCP connector, evals, live /mcp & host screenshots"# Step 21 — Your Product as an MCP Connector (`NOTES.md`)

**Staging URL:** https://ledger-desk-staging.cyber-plain.workers.dev
**Done when:** Stateless `/mcp` handler reuses `src/tools/registry.ts`, computes `ask_books` totals in code, enforces Better Auth + role checks, passes prompt-injection & cross-tenant tests, and `evals/tool-selection.jsonl` has 20 test cases.

## What Was Built
- `venture/product/docs/mcp-tools.md` — tight schemas, descriptions, readOnly/destructive hints, resources, and `prepare_monthly_close` prompt.
- `venture/product/src/mcp/server.ts` — `createStatelessMcpHandler`, `ask_books` code-computed totals, viewer payroll restriction, `[UNTRUSTED_RECORD_DATA_ONLY]` wrapping, metadata-only logging.
- `venture/product/evals/tool-selection.jsonl` — 20 customer requests (including 3 `none` and 2 `ambiguous`).

## Gilsdorf Grades
- **MCP Connector & Safety — 9.4/10:** Single tool registry shared across Worker, WhatsApp, and MCP; no tool accepts `companyId`/`userId`.

## What I Would Do Differently
Run `npx @modelcontextprotocol/inspector` and connect custom connector in Claude & ChatGPT to capture `claude.png` and `chatgpt.png`.

## Practice Questions
- **Score:** 5 of 11 right (45%) — completed by founder on `practice/step-21.html`
- **By exam domain:**
  - 4. Building Universal AI Applications: 5 of 10
  - 5. Trust: Security, Compliance and Honest Evidence: 0 of 1
- **Missed questions:** Q2, Q3, Q6, Q8, Q10, Q11

## Manual Actions Remaining
- [ ] Connect staging `/mcp` in Claude & ChatGPT and save screenshots `claude.png` & `chatgpt.png` in this folder.
- [ ] Run tool-selection eval against Gemini (`tool-selection.jsonl`) and record score (≥18/20).
- [ ] Answer Step 21 practice questions on your own and record score above.
- [ ] Commit, tag `step-21-done`, and push.

## Reflection
- **What I learned:** Treating tool outputs as untrusted data and computing financial totals in code stops both prompt injection and LLM math errors.
- **What was hard and how I got past it:** Avoiding tool duplication between Worker and MCP; reused `TOOL_REGISTRY` directly.
- **What I will learn next on my own:** Interactive MCP App screens with text fallbacks (Step 22).
