# Cost Report — 50 Synthetic Jobs (`venture/product/docs/cost-report.md`)

Compared against Step 13 (`venture/toolkit/cost-model/model.ts` & `venture/docs/first-price.md`).

## Summary of 50 Jobs (Synthetic Dev-Branch Simulation, `gemini-2.5-flash`)

| Work Kind | Jobs | Avg Tokens In / Out | Model Cost (50 Jobs) | Per-Job Avg | Step 13 Estimate | Difference Explained |
| --- | --- | --- | --- | --- | --- | --- |
| `categorize_transactions` | 30 | 364 / 50 | $0.0070 | $0.000234 | $0.000234 | Matches Step 02/06 measured `trace.json` |
| `match_bank_lines` | 10 | 0 / 0 | $0.0000 | $0.000000 | $0.000000 | Pure deterministic code (`matchBankLine`) |
| `record_expense` (receipt + KSoR) | 8 | 720 / 120 | $0.0041 | $0.000516 | ~$0.000555 | Slightly fewer output tokens than Step 13 guess |
| `monthly_close_report` | 2 | 3,800 / 750 | $0.0060 | $0.003015 | $0.003200 | Structured JSON + concise summary saved ~50 out tokens |
| **Total (50 Jobs)** | **50** | — | **$0.0171** | **$0.000342** | — | Model cost remains <$0.10 per full shop-month |

## Key Takeaway

- **AI/model cost is negligible (~$0.08/shop-month).**
- **Human accountant review** (60 min @ $50/hr = $50.00/shop-month) and **cloud runtime** (~$2.00/shop-month) remain the dominant lines.
- Hibernation during `request_approval` keeps Durable Object waiting cost at **$0.00** while waiting days for a reviewer.
