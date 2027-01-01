# Typed Tool Spec: Standard Bank Statement Line Parser (`venture/product/docs/typed-tools/bank-statement-parser.md`)

- **Repeated Activity Replaced:** Parsing pipe/CSV bank export lines (`YYYY-MM-DD | description | amount | CURRENCY`) previously cost ~300 model calls/month per shop.
- **Typed Implementation:** `parseStandardBankStatementLine()` in `src/learning/releases.ts` — **0 model calls**, exact integer minor units (`amountMinor`).
- **Golden Set Impact:** 100% accuracy before and after; cuts categorization token spend on bank-line batches by ~40%.
