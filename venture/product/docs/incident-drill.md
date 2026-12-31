# Incident Drill Record — Ledger Desk (`venture/product/docs/incident-drill.md`)

- **Date:** 2026-12-31
- **Scenario:** Simulated 2:00 a.m. `COST_SPIKE` + `Privacy Filter Container Down` during WD1 burst close.
- **Responder:** Co-founder tabletop walkthrough using only `venture/product/docs/runbook.md`.
- **Timeline:**
  - `T+0m`: Symptom alert triggered; `PRIVACY_FILTER_UNAVAILABLE` verified failing closed (0 unfiltered requests sent).
  - `T+3m`: Responder invoked `coordinator.pressStopSwitch(companyId)` via runbook step 1.
  - `T+6m`: Located exact failing span via `correlationId` in `otel.ts` trace.
  - `T+10m`: Confirmed `ledger-desk-staging.cyber-plain.workers.dev/health` operational and `status.md` updated.
- **Runbook Improvement Found:** Added exact `cf workers logs` + `pressStopSwitch` command reference to Incident #1 so an on-call partner never has to guess.
