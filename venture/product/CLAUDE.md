# Ledger Desk Product (`venture/product/`) — Standing Instructions

**Slice (MVP):** One complete monthly close for independent retail shops (1–3 outlets): import/record expenses (with receipt), categorize via admitted KSoR rules, match bank lines, chase unclear exceptions, obtain qualified accountant approval via signed link, and deliver monthly close reports by working day 5.

## Pinned Versions (Checked per Step 16)

- `agents`: `0.35.x`
- `@earendil-works/pi-durable`: `1.8.x`
- `@earendil-works/pi-ai`: `1.8.x`
- `@openai/agents`: `0.23.x` (Step 16 comparison only)
- Node.js `24+`, TypeScript strict mode, Cloudflare Workers (`cf` CLI) + Neon Postgres (forced RLS)

## Architecture — One Core, Two Faces, Three Records

- **Face 1 (Step 18–20):** Standalone durable AI Worker (`company:<companyId>:conversation:<conversationId>`), signed approval links, `/api/v1/...`, and WhatsApp channel (`/channels/whatsapp`).
- **Face 2 (Step 21+):** MCP connector and MCP App screens inside Claude & ChatGPT, exposing the **exact same** tool registry in `src/tools/`.
- **KSoR (`venture/ksor/`):** Only rules admitted by `ksor build` reach the worker; every decision cites document ID and version.
- **SSoR (`src/ssor/`):** Append-only `matters` + `case_records` per matter, two timestamps, server-assigned `origin` (`observed` | `confirmed` | `reported` | `inferred`), decisions recorded **before** actions.
- **DSoR (`src/dsor/`):** Governed door (`LedgerPort`) with swappable adapters (`native-neon`, `fake`, later QBO/Xero in Step 45). Tools **never** query Postgres or vendor APIs directly.
- **One Workflow per process:** `MonthlyClose` with stable ID `company:<companyId>:close:<yyyy-mm>`.
- **One Coordinator per worker:** Budget reservation, period lock, and stop switch.
- **Tenant isolation:** Company and role ALWAYS come from verified session/assignment (`src/auth/tenant.ts`), never from tool input, headers, or model output.

## Rules & "Never" List

- Read `node_modules/@earendil-works/pi-durable/README.md` before calling any Pi Durable API; never guess an API.
- Save idempotency keys via `api.memo()` / persistent intent record **before** any side effect; never blindly retry `OUTCOME_UNKNOWN`.
- Store money strictly as integer minor units (`amountMinor`) with ISO 4217 currency code.
- **Never** commit or push, never commit secrets (`.dev.vars`), never commit PII or real customer data.
- **Never** bypass forced RLS, role checks, or human approval gates.
- **Never** add dependencies that duplicate the core (no separate database/auth SaaS for tenant data).
- Run `npm test` (`node --experimental-strip-types test/run-all.ts`) after every change.

## Accepted Trade-Offs

- Open stack (`Pi Durable` + `Workflows` + `Neon`) means more code to operate ourselves than Claude Managed Agents, accepted for lower per-job cost and model independence.
- Integer minor-unit math is slightly more verbose than floats, accepted to prevent silent rounding errors.

## Docs

- `venture/product/docs/architecture.md` — 4-layer & 6-layer mapping
- `venture/product/spec.md` — one-page slice spec & failure cases
- `venture/docs/scope.md` — MVP boundaries & evidence rule
- `venture/docs/data-permission.md` — pilot data handling & redacted permissions
