# Financial Plan, Fleet, Raising & Reference Worker (`venture/docs/finance/plan.md`)

- **Break-Even Volume:** Fixed costs `\$2,000/mo` / Contribution I per shop `\$124.25` = **17 paying shops**.
- **3 Scenarios (12-Month Model, `reports/financial-model.ts`, starting cash \$10,000):**
  - *Slow (+1 shop/mo):* Breaks even Month 12+, requires lean founder draw.
  - *Expected (+3 shops/mo):* Hits break-even in **Month 6**, ends Month 12 profitable with **36 shops**.
  - *Fast (+5 shops/mo):* Hits break-even in **Month 4**, ends Month 12 with **60 shops**.
- **Bootstrapping vs Raising Decision:** **Bootstrap** — break-even is only **17 shops** inside existing runway; outside equity would dilute ~35–45% across Seed/Series A (`computeCapTableDilution`) just to buy overhead before distribution is proven.
- **First Reference Worker (`37.9`):** `CloseWorker v2` (Neon/QBO DSoR + Step 31 Privacy Filter + Step 44 Typed Bank Parser) — closes 300-entry retail month in < 10 min, **84% verified autonomy**, refuses unapproved FX/splits, escalates to reviewer.
