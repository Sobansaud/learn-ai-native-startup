# Incident Runbook — Ledger Desk (`venture/product/docs/runbook.md`)

| # | Incident | How to Detect | Immediate Stop | Fix & Verify | Customer Comms |
| --- | --- | --- | --- | --- | --- |
| 1 | **Runaway Worker / Cost Spike** | `COST_SPIKE` alert or AI Gateway spike | Trigger `coordinator.pressStopSwitch(companyId)` | Inspect `correlationId` trace; cap budget; resume after fix | Email affected owner if close delayed |
| 2 | **Wrong Total / Duplicate Entry** | Owner report or `dsor_audit` mismatch | Pause `MonthlyClose` for company | Check `idempotencyKey` & KSoR version; post reversing entry via `DsorDoor` | Direct notice to affected shop |
| 3 | **Privacy Filter Container Down** | `PRIVACY_FILTER_UNAVAILABLE` (`503`) | Automatic **fail-closed** (blocks unfiltered model calls) | Restart `privacy-filter` container / check `standard-1` memory | Update `status.md` if > 15 min |
| 4 | **Model Provider Outage** | AI Gateway `5xx` rate > 5% | Router auto-falls back to compliant secondary model | Verify fallback model passes `dataClass` policy | Update `status.md` if degraded |
| 5 | **Suspected Cross-Tenant Leak** | CI `cross-tenant` failure or user report | Revoke session tokens + `pressStopSwitch` globally | Inspect RLS policy & `audit_logs`; patch & run full `cross-tenant/suite.ts` | Mandatory disclosure to affected owners |
