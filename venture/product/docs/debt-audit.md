# Technical Debt Audit — Ledger Desk (`venture/product/docs/debt-audit.md`)

Audited `venture/product/` for 10× load and production reliability:

| ID | File & Area | Finding | Risk at 10× Load | Triage |
| --- | --- | --- | --- | --- |
| D1 | `src/dsor/port.ts` | `findByReceiptHash` scans in-memory array `O(n)` | Slow lookups at 50k+ receipts | **Fix Now (Sprint 1)** — add index / indexed map & test |
| D2 | `src/mcp/server.ts` | `callLogs` array grows unbounded in memory | Memory bloat under long-lived isolates | **Fix Now (Sprint 1)** — cap ring buffer / flush to usage store |
| D3 | `src/index.ts` | `fetch()` only exposes `/health` stub without routing `/mcp` & `/api/v1` | Needs full router wiring for prod | **Fix in Parallel (Sprint 2)** |
| D4 | `migrations/0002_core_tables.sql` | No `usage` SQL table yet in migration | Needed before live Neon pilot metrics | **Fix Now (Sprint 1)** — add `0003_usage_and_platform.sql` |
| D5 | `package.json` | `wrangler` devDependency has transitive `npm audit` warnings | Dev-only; zero runtime impact | **Acceptable Debt** (revisit `2027-01-15`) |
