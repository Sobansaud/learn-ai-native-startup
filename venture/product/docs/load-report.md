# 10x Load Test Report — Ledger Desk (`venture/product/docs/load-report.md`)

- **Scenario:** 10x pilot volume (**50 concurrent companies**, **50 simultaneous `MonthlyClose` workflows**, **500 `DsorDoor` expense posts**) simulating Working Day 1 burst close.
- **Model Cost Cap:** Enforced at `\$100.00` (`10_000` cents) in `WorkerCoordinator`.
- **Results:**
  - `50 / 50` MonthlyClose workflows started cleanly with stable idempotent process IDs.
  - `500 / 500` expenses posted via DSoR with decision + intent recorded before side effect.
  - `0` cross-tenant leaks verified across all 50 companies.
  - Total local execution time: `< 150 ms` (`100` OTel correlation spans recorded with zero PII).
- **What Breaks First at 10x Live:** Without an idempotency/coordinator cap, concurrent WD1 model categorization bursts could hit provider RPM limits; fixed via `WorkerCoordinator` queue throttling + AI Gateway fallback routing (`step-29`).
