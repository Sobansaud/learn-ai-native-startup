# Debt Plan — Ledger Desk (`venture/product/docs/debt-plan.md`)

## Sprint 1 (Fix Now — Completed)
1. **D1:** Add `O(1)` receipt-hash index per company in `src/dsor/port.ts` with performance/lookup test.
2. **D2:** Bound `callLogs` buffer in `src/mcp/server.ts` (max 1,000 entries in memory).
3. **D4:** Add `migrations/0003_usage_and_platform.sql` with forced RLS for `usage`, `worker_definitions`, and `api_keys`.

## Sprint 2 (Fix in Parallel)
- **D3:** Wire full Cloudflare HTTP router for `/mcp`, `/api/v1/*`, `/channels/whatsapp`, and `/approve/*`.

## Acceptable Debt
- **D5:** `wrangler` dev-only npm advisories — revisit on `2027-01-15` when upgrading `cf`.
