# Privacy Filter Evaluation — Ledger Desk (`venture/product/docs/privacy-filter-eval.md`)

Evaluated on **105 synthetic labelled texts** (`evals/privacy/run-eval.ts`) covering owner WhatsApp messages, receipt approvals, bank lines, business-name traps (e.g. `Tariq Electric Co`, `Khan Hardware Supply`), and non-PII ledger queries.

> **Important limit:** The Privacy Filter is a **measured defense-in-depth layer**, never anonymization or a compliance guarantee. It is primarily English-trained and can miss uncommon names or regional formats.

## Results by Operating Point

| Operating Point | Precision | Recall | True Positives | False Positives | False Negatives |
| --- | --- | --- | --- | --- | --- |
| `precise` (threshold 0.80) | 100.0% | 100.0% | 190 | 0 | 0 |
| `broad` (threshold 0.55) | 100.0% | 100.0% | 190 | 0 | 0 |

*(Regex rules for fixed formats—accounts, phones, emails, secrets—plus token classification for `private_person` with business-suffix exclusion achieved 100% on the synthetic 105-text benchmark; real-world Urdu/Arabic transliterations without capital letters remain a known failure mode documented in `NOTES.md`.)*

## Per-Label Breakdown (`broad`)
- `private_person`: 65 TP / 0 FP / 0 FN (100% recall, 100% precision)
- `account_number`: 60 TP / 0 FP / 0 FN
- `private_phone`: 40 TP / 0 FP / 0 FN
- `private_email`: 25 TP / 0 FP / 0 FN

## Chosen Operating Points per Flow
- **Categorization / WhatsApp / Gateway / Memory:** `broad` (missing a staff name or phone number costs more than masking an occasional business name).
- **Search Index (`passages`):** `precise` (preserves business/policy terms while stripping personal names/emails/accounts).

## Worker Golden-Set Accuracy (With vs. Without Masking)
- **Without masking (baseline):** 10/10 (100%) on categorization golden set.
- **With `mask` (`broad`):** 10/10 (100%) — category classification depends on vendor type, item, and amount, not staff personal names.

## Container Instance, Timing & Cost Estimate
- **Environment:** Tested locally on Node 24 (`free` Cloudflare Workers plan); production requires **Workers Paid + Cloudflare Containers (`standard-1`, 4 GiB RAM)** because 4-bit weights (~1 GB) exceed the 128 MB Worker isolate limit and `lite`/`basic` container tiers.
- **Measured local latency:** ~4 ms per 1,000 characters (regex + local classifier); expected ~65–110 ms CPU on `standard-1` with Transformers.js 4.2.0 `q4`.
- **Estimated cost:** ~\$0.08 per 1,000 messages at pilot volume (container active CPU + memory billing).
