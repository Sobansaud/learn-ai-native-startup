# MCP Tools, Resources & Prompts — Ledger Desk (`venture/product/docs/mcp-tools.md`)

All tools reuse `venture/product/src/tools/registry.ts` and resolve company/user/role strictly from Better Auth OAuth + `resolveTenantContext()`. **No tool takes `companyId` or `userId`.**

## Tools

| Tool Name | When to Use (and NOT Use) | Key Inputs | Annotations | Role |
| --- | --- | --- | --- | --- |
| `get_close_status` | Check current month's close status & open counts. Do NOT use to list individual transactions. | `period` (`YYYY-MM`) | `readOnlyHint: true`, `destructiveHint: false` | `viewer`, `reviewer`, `owner` |
| `list_open_questions` | List unclear transactions needing owner answers. | `period` (`YYYY-MM`) | `readOnlyHint: true`, `destructiveHint: false` | `viewer`, `reviewer`, `owner` |
| `answer_question` | Record owner's answer to an open question. | `questionId`, `choice`, `note?` | `readOnlyHint: false`, `destructiveHint: false` | `owner`, `reviewer` |
| `list_exceptions` | List close exceptions (duplicates, missing receipts, FX). | `period` (`YYYY-MM`) | `readOnlyHint: true`, `destructiveHint: false` | `viewer`, `reviewer`, `owner` |
| `ask_books` | Answer financial questions (`spend_by_category`, `spend_by_supplier`, `cash_position`, `period_profit`, `period_comparison`) using exact code-computed decimals. Do NOT do math in the model. | `queryType` (enum), `period`, `comparePeriod?`, `filter?` | `readOnlyHint: true`, `destructiveHint: false` | `viewer` (totals only), `owner` / `reviewer` (all lines incl. payroll) |
| `record_expense` | Record an expense from chat + receipt hash. Returns signed upload link if no receipt file attached. | `supplier`, `date`, `amountMinor`, `currency`, `receiptHash?`, `idempotencyKey` | `readOnlyHint: false`, `destructiveHint: false` | `owner` |
| `review_open_questions` | Open interactive MCP App review screen (plus full text fallback). | `period` (`YYYY-MM`) | `readOnlyHint: true`, `destructiveHint: false` | `viewer`, `reviewer`, `owner` |
| `start_close` | Start `MonthlyClose` Workflow as an MCP Task. | `period` (`YYYY-MM`) | `readOnlyHint: false`, `destructiveHint: false` | `owner` |
| `get_job_status` | Fallback status tool for clients without MCP Tasks. | `taskId` | `readOnlyHint: true`, `destructiveHint: false` | `viewer`, `reviewer`, `owner` |
| `approve_close` | **Irreversible:** lock and approve monthly close. Requires elicitation confirmation (or two-call code fallback). | `period`, `confirmationCode?`, `requestState?` | `readOnlyHint: false`, `destructiveHint: true` | `reviewer`, `owner` |

## Resources (Company-Scoped)

- `ledger://accounts/chart` — Company's chart of accounts.
- `ledger://reports/{period}` — Current period close summary (marked `UNCLOSED` or `CLOSED`).

## Prompt

- `prepare_monthly_close` — Guided routine prompt for month-end close preparation.
