# Unit Economics — Ledger Desk (`venture/docs/unit-economics.md`)

> **Sample Size Caveat (`Waiting on time`):** Ledger Desk is currently in pre-launch / synthetic staging validation (`demo_bakery` + pilot target pricing from Step 13). No full month of live paying-customer bills has elapsed yet; numbers below are computed by `reports/contribution.ts` from synthetic usage rows and our Step 13 cost model without estimating missing live days.

## Monthly Contribution Statement (Per Shop, Starter Plan @ \$149/mo)
| Line Item | Amount (USD) | Notes |
| --- | --- | --- |
| **Revenue** (1 accepted monthly close) | **\$149.00** | Starter plan (up to 300 entries/mo) |
| Model calls (`gemini-2.5-flash` + fallback) | -\$1.40 | ~300 receipts/entries categorized |
| Runtime (Workers, DO, Workflow + Privacy Filter Container est.) | -\$0.85 | Includes `standard-1` container share |
| Human Reviewer / Accountant time (45 min @ \$30/hr) | -\$22.50 | **Biggest cost line (90.9% of direct cost)** |
| **Contribution I** | **\$124.25** | **83.4% Contribution I Margin** |
| Worker & Platform Overhead (Neon, OTel, Gateway) | -\$5.00 | Shared infrastructure allocation |
| **Contribution II** | **\$119.25** | **80.0% Contribution II Margin** |

## Biggest Line & How to Shrink It
- **Biggest line:** Human accountant review time (**\$22.50 / shop**, >90% of direct cost). Model cost is only \$1.40.
- **What shrinks it:** Improving KSoR rule coverage + supplier memory so review drops from 45 min to 25 min saves **\$10.00/shop** (7x more impact than cutting model cost in half).

## Price Floors
Total direct cost per shop = `\$24.75`:
- **50% Contribution I Floor:** `\$24.75 / (1 - 0.50)` = **\$49.50 / month**
- **70% Contribution I Floor:** `\$24.75 / (1 - 0.70)` = **\$82.50 / month**
- Chosen price (`\$149.00 / month`) sits comfortably above the 70% margin floor.

## CAC, LTV & Payback (Early Pilot / Outreach Basis)
- **CAC:** Direct founder outreach + local market visits (~4 hrs @ \$25/hr + transport per converted shop across 5 outreach targets) = **~\$180.00** (small sample — 0 paid conversions closed yet; discovery interviews only).
- **LTV:** Assuming 18-month average retention × `\$119.25` Contribution II = **\$2,146.50** (LTV:CAC ≈ **11.9x**).
- **Payback Period:** `\$180.00 / \$119.25` ≈ **1.5 months**.
