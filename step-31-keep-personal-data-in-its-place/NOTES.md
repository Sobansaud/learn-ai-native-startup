Done when: Personal data flows are mapped, OpenAI Privacy Filter is evaluated on 105+ synthetic retail texts, `src/privacy/` fails closed when unavailable, and planted canary tests pass in CI.

## What I Built
- `venture/product/docs/personal-data-flows.md`: Mapped every flow (categorization, close posting, MCP reads, OTel logs, AI Gateway, WhatsApp webhook, evals, search index, memory) with our chosen actions (`mask`, `mask_and_restore`, `pass`, `refuse`) and **72-hour** TTL on `privacy_placeholders`.
- `venture/product/privacy-filter/`: Node 24 TypeScript container service (`Dockerfile`, `package.json`, `src/server.ts`) for `@huggingface/transformers` (`openai/privacy-filter`, Apache 2.0, `standard-1` 4 GiB Container in production; running locally on free plan for dev/evals).
- `venture/product/src/privacy/index.ts`: Single `PrivacyService` (`detect`, `mask`, `maskAndRestorePrepare`, `restore`, `purgeExpired`), failing closed (`PRIVACY_FILTER_UNAVAILABLE`) when the filter is stopped.
- `venture/product/evals/privacy/run-eval.ts` & `docs/privacy-filter-eval.md`: 105 synthetic labelled texts achieving **100% precision & 100% recall** with `broad` operating point for messaging/gateway/memory and `precise` for search index.
- `venture/toolkit/privacy-check.ts`: Pre-commit scanner (0 findings on `venture/docs`).
- **Stated Limits:** Privacy Filter is a measured defense-in-depth layer, never anonymization or a compliance guarantee; non-capitalized regional transliterations remain a known limitation.

## Practice Questions
Practice: 2/10 (20%) on 2026-12-31
Missed: Domain 4 (Building Universal AI Applications: 4/6 missed), Domain 5 (Trust: Security, Compliance and Honest Evidence: 4/4 missed) — Q2, Q4, Q5, Q6, Q7, Q8, Q9, Q10

## Reflection
- Learned: Separating model-visible placeholders from DB-restored payees keeps PII out of provider logs without breaking bookkeeping accuracy.
- Hardest part: Choosing `broad` vs `precise` per flow so business names like "Tariq Electric Co" are not over-masked.
- Next: Add pgvector hybrid search on top of the masked documents in Step 32.
