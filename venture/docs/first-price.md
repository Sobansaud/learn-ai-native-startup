# First Price & Contribution I — Ledger Desk

> **Important Honesty Note:** Real Step 12 interviews have **not** been completed yet. Therefore, `monthlyPriceUsd` and competitor spend comparisons are currently labeled **`guessed`** until real interviewees quote what they pay today.

## 1. Proposed First Price (Outcome-Based)

- **Offer:** Monthly books reconciled and closed by working day 5, reviewed by a qualified accountant, with a plain-English cash & exception summary.
- **Local Market Quote (Founder-reported informal talks):** All interviewed owners reported confusion with their books (2–3 hours spent) and paying **~PKR 10,000/month** to a local bookkeeper; founder quoted **PKR 8,000/month** (~$28–$30 USD/month equivalent) as an entry price.
- **Draft USD model baseline (for international/benchmark cost model):** **$350 / month** per multi-outlet retail group *(label: `guessed` — adjust to local market currency/volume once formal `INT-01`–`INT-10` notes are recorded)*.

## 2. Contribution I (One Shop, One Month — `gemini-2.5-flash`)

From `venture/toolkit/cost-model/model.ts`:

| Line | Amount (USD) | Label | Source |
| --- | --- | --- | --- |
| Revenue (monthly close) | $350.00 | `guessed` | Pending Step 12 interview quotes |
| Model calls (`categorize` + `exceptions` + `report`) | ~$0.08 | `measured` (categorize tokens) / `guessed` (counts) | Step 02/06 Gemini `trace.json` |
| Deterministic bank matching | $0.00 | `measured` | Pure TypeScript (`matchBankLine`) |
| Cloud runtime (Workers + DO + Neon share) | $2.00 | `guessed` | Estimated serverless share |
| Human accountant review (60 min @ $50/hr) | $50.00 | `guessed` | Estimated contractor rate |
| **Total Variable Cost** | **~$52.08** | — | — |
| **Contribution I** | **~$297.92 (85.1%)** | — | — |

## 3. Sensitivity Analysis (Half vs. Double)

| Driver | 0.5× Contribution | Base Contribution | 2× Contribution | Total Swing |
| --- | --- | --- | --- | --- |
| **Accountant review minutes** | ~$322.92 | ~$297.92 | ~$247.92 | **$75.00** |
| **Accountant hourly rate** | ~$322.92 | ~$297.92 | ~$247.92 | **$75.00** |
| Runtime share | ~$298.92 | ~$297.92 | ~$295.92 | $3.00 |
| Transaction count | ~$297.96 | ~$297.92 | ~$297.85 | $0.11 |

## 4. The Line That Matters Most

**Human accountant review (`reviewMinutesPerJob × reviewerHourlyRateUsd`)** dominates variable cost — over **95%** of total cost! Model tokens are pennies.

**How to test it next:** Time a real qualified accountant reviewing one synthetic close package (Steps 14/18) and ask Step 12 interviewees what they paid in the last 12 months (`INT-NN` quotes).
