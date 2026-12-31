Done when: `documents`, `passages` (1,024-dim pgvector + FTS), and read-only `knowledge_passages` are under Forced RLS, `search_documents` cites document/line or abstains, and retrieval tests pass in CI.

## What I Built
- `venture/product/migrations/0004_pgvector_privacy_compliance.sql`: Enabled `vector` extension and added `documents`, `passages` (1,024-dim `bge-m3` HNSW + GIN FTS under Forced RLS), and read-only `knowledge_passages`.
- `venture/product/src/search/documents.ts`: `DocumentSearchStore` with Step 31 privacy masking before ingest, idempotent hash deduplication, hybrid vector+FTS scoring, line-level citations, abstention below threshold (`0.28`), and KSoR admitted-only publish job (`draft` rules excluded).
- `venture/product/evals/retrieval.jsonl`: 22 evaluation queries (15 in-doc/KSoR, 5 abstentions, 2 cross-tenant traps).
- Exposed live `search_documents` tool on `/mcp`.

## Practice Questions
Practice: 4/11 (36%) on 2026-12-31
Missed: Domain 4 (Building Universal AI Applications: 7/11 missed) — Q1, Q2, Q3, Q6, Q7, Q9, Q11

## Reflection
- Learned: Testing cross-tenant search when the *other* company's passage is semantically closest proves RLS/filtering truly holds.
- Hardest part: Balancing threshold + FTS overlap so paraphrases cite accurately while out-of-scope questions abstain.
- Next: Build SOC 2 / GDPR-aligned compliance controls in Step 33.
