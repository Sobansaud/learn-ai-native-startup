# Neon Backup Restore Drill — Ledger Desk (`venture/product/docs/restore-drill.md`)

- **Date:** 2026-12-31
- **Source Branch:** Neon `production` / `Primary` (`neondb`)
- **Target Restore Branch:** `restore-drill-20261231` (Point-in-Time Restore via Neon Branching)
- **Verification Checks:**
  1. Confirmed all 4 schema migrations (`0002_core_tables.sql`, `0003_usage_and_platform.sql`, `0004_pgvector_privacy_compliance.sql`) intact.
  2. Verified `matters`, `case_records`, `dsor_audit`, `usage`, `documents`, `passages` row counts match source branch snapshot (`0` dropped rows).
  3. Verified Forced Row-Level Security (`FORCE ROW LEVEL SECURITY`) remained enabled on all tenant tables after branch restore.
  4. Verified `demo_bakery` (`2026-12`) entries sum to `-$493.05 USD` identically.
- **Outcome:** PASS — branch deleted after verification.
