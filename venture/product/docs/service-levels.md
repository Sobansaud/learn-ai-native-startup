# Service Levels & Symptom Alerts — Ledger Desk (`venture/product/docs/service-levels.md`)

## Service Level Objectives (SLOs)
1. **Monthly Close Timeliness:** >= **99.0%** of scheduled closes reach `ready_for_review` by **Working Day 5 (WD5) 17:00**.
2. **Accepted Close Accuracy:** >= **95.0%** of closes approved by the shop owner/accountant without rejected totals.
3. **Unit Cost Guardrail:** Average model + runtime cost per close stays **<= \$0.50** (alerts if > \$1.00).

## Symptom Alerts (Customer-Facing Only)
- **Alert 1 (`CLOSE_LATE_WD4`):** Fires on WD4 at 12:00 if any active company's `MonthlyClose` is still `running` or stalled.
- **Alert 2 (`HIGH_ERROR_RATE`):** Fires if > 2% of `/mcp` or `/api` calls return `5xx` or `PRIVACY_FILTER_UNAVAILABLE` over 5 minutes.
- **Alert 3 (`COST_SPIKE`):** Fires if hourly spend exceeds `2x` rolling 7-day average (`WorkerCoordinator` cap triggers automatically).
