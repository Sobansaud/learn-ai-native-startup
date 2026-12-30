# Open-Weight Model Trial — Ledger Desk (`venture/docs/model-trial.md`)

## Models Compared (Routine Bank-Line Categorization)

1. **Current Baseline:** `gemini-2.5-flash` (`$0.30/1M in`, `$2.50/1M out`)
2. **Open-Weight Candidate (Workers AI — stays inside Cloudflare):** `@cf/meta/llama-3.3-70b-instruct-fp8-fast` (`~$0.29/1M in`, `~$2.25/1M out` / Workers AI free daily neurons)

## Comparison Framework (Step 06 Golden Set — 20 Cases, 5 Held-Out)

| Metric | `gemini-2.5-flash` (Measured Step 06) | `@cf/meta/llama-3.3-70b-instruct-fp8-fast` (Trial Target) |
| --- | --- | --- |
| Open cases passed | `11 / 15` (all non-429 passed) | Pending live Workers AI binding run |
| Held-out passed | `1 / 5` (`c18`, `c20` safely escalated `NEEDS_REVIEW`) | Pending live Workers AI binding run |
| Data class compliance | `customer-financial` allowed | `customer-financial` allowed (runs on Cloudflare Workers AI) |
| Cost per successful job | `~$0.000207` / case | Estimated `~$0.00018` / case |

## Decision (Founder)

- **Keep `gemini-2.5-flash` as primary**, register `@cf/meta/llama-3.3-70b-instruct-fp8-fast` in `ModelRouter` as an approved `customer-financial` fallback for `categorize` activity once Workers AI binding is enabled in Cloudflare.
- Never route `personal` data class to any unapproved model, even on fallback.
