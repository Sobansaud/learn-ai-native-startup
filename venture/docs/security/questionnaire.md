# Security Questionnaire Answers — Ledger Desk (`venture/docs/security/questionnaire.md`)

| Question | Answer | Evidence / Status |
| --- | --- | --- |
| How is customer data isolated between tenants? | Every table in Neon uses `company_id` with Forced RLS; Durable Objects & R2 use `company:<id>:` prefixes; tenant context is never accepted from tool args. | `migrations/0002_core_tables.sql`, `src/auth/tenant.ts`, `test/cross-tenant/suite.ts` |
| Do AI models train on customer data? | No in production (enterprise/API zero-data-retention terms); PII is masked upstream by our Privacy Filter before leaving the Worker. | `docs/personal-data-flows.md`, `docs/security/subprocessors.md` |
| How are actions audited? | Financial actions are recorded before execution in `dsor_audit`; sign-ins, role changes, exports, and deletions are recorded in `audit_logs` (owner-readable). | `src/dsor/door.ts`, `src/security/compliance.ts` |
| How do customers delete their data? | `delete-company.ts` deletes Postgres rows, pgvector passages, R2 objects, DO state, and 72h placeholder mappings, and scrubs PII from append-only logs. | `scripts/delete-company.ts`, `docs/deletion.md` |
| Have you had an independent penetration test? | **Open Gap:** Automated red-team suite runs in CI (`evals/redteam/redteam.ts`); external human pen test is scheduled before 25+ paying firms. | **Gap** (`framework-review.md`) |
| Have you tested backup restoration? | Yes — Neon PITR branch restore drill completed and verified against row counts. | `venture/product/docs/restore-drill.md` |
