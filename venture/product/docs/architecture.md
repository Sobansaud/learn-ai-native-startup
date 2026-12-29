# Product Architecture — Ledger Desk (`venture/product/docs/architecture.md`)

## Ownership Line

- **Host-owned (above the line):** Claude, ChatGPT, other MCP clients (their chat UI & host model).
- **Ledger Desk-owned (below the line):** Both faces, shared tool layer, KSoR, SSoR, DSoR governed door, Better Auth, Neon RLS, Workflows, Durable Objects, R2, and evals.

## Four Layers & Six Book Layers Mapping

| Academy Layer | Book Layer (6 Verbs) | Component in Ledger Desk | Slice (MVP) or Later? | Built In |
| --- | --- | --- | --- | --- |
| **Channels** | **Channels connect** | WhatsApp Cloud API (`/channels/whatsapp`), signed approval links, `/api/v1/...` | **Slice** | Steps 18, 20 |
| **Channels** | **Channels connect** | Claude & ChatGPT MCP connectors & directories | **Later** | Steps 21–23, 38–40 |
| **Layer 1: Two Faces** | **Runtime executes** | Standalone durable worker (`company:<id>:conversation:<id>`), `MonthlyClose` Workflow, `WorkerCoordinator` DO | **Slice** | Steps 18, 19 |
| **Layer 1: Two Faces** | **Runtime executes** | MCP server reusing `src/tools/` | **Later** | Step 21 |
| **Layer 2: Product Core** | **Memory remembers** | Per-conversation state in DO (never authorizes or decides rules) | **Slice** | Step 18 |
| **Layer 2: Product Core** | **KSoR knows** | `venture/ksor/` (20 bookkeeping & close rules; only admitted docs reach worker with ID + version) | **Slice** | Step 08, 18 |
| **Layer 2: Product Core** | **SSoR tracks** | `matters` + append-only `case_records` (`observed` / `confirmed` / `reported` / `inferred`, two times, decisions before action) | **Slice** | Step 19 |
| **Layer 2: Product Core** | **DSoR acts** | `src/dsor/` governed door + `LedgerPort` (`native-neon` & `fake` adapters now; QBO/Xero in Step 45) | **Slice** | Step 18, 45 |
| **Layer 3: Trust** | Trust guardrails | Better Auth + organization plugin (`owner` / `reviewer` / `viewer`), `src/auth/tenant.ts`, forced RLS, immutable audit table | **Slice** | Steps 18, 20, 30 |
| **Layer 4: Data & Infra** | Storage & runtime | Neon Postgres (forced RLS, pgvector later), Cloudflare Workers/DO/Workflows/R2, AI Gateway, Stripe (Step 37) | **Slice** (Neon/CF/R2) / **Later** (pgvector, Stripe) | Steps 18–20, 32, 37 |

## Three Records Summary

1. **KSoR (`venture/ksor/`):** Rules `01`–`20` (ordinary/necessary expense, owner drawings, mixed receipts, capitalization threshold, $75 receipt materiality, reconciliation to zero, integer minor units, refund sign, FX review, duplicate detection, split payment manual, sales tax, merchant fee gross-up, payroll taxes, gift cards, WD5 cutoff, loan split, owner equity, 25% variance, immutable closed periods).
2. **SSoR (`src/ssor/`):** One matter per shop-month (`company:<id>:close:<yyyy-mm>`). Stores episodes, claims, decisions, KSoR versions relied on, and DSoR evidence IDs.
3. **DSoR (`src/dsor/`):** Pipeline executed in strict order: `identity → tenant → authority (DB re-check) → default deny → idempotency claim → fresh state → controls/KSoR → decision recorded BEFORE answer → intent recorded BEFORE side effect → adapter call → OUTCOME_UNKNOWN safety → evidence row`.
