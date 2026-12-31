# Security Framework Review — Ledger Desk (`venture/docs/security/framework-review.md`)

> **Important Notice:** This review is engineering preparation for buyer security questionnaires (mapped to **SOC 2 Type I Trust Services Criteria** and **GDPR / Pakistan Personal Data Protection principles**). It is **not** a SOC 2 certification, audit report, or legal opinion. A qualified CPA/auditor or lawyer must review before any formal compliance claim is made.

## Target Framework & Why
Target buyers are independent retail shops (1–3 locations) and the **accounting practices** that resell Ledger Desk to their retail clients. Accounting practices ask for SOC 2-aligned controls (tenant isolation, audit trail, access reviews, retention) and data-protection clarity on AI providers.

## Control Mapping & Gaps

| Control | Framework Ref | Where Met in Repo | Status | Remediation / Next Step |
| --- | --- | --- | --- | --- |
| Logical Tenant Isolation | SOC 2 CC6.1 / GDPR Art. 32 | `venture/product/src/auth/tenant.ts`, `migrations/0002_core_tables.sql` (forced RLS), `test/cross-tenant/suite.ts` | Met | Keep CI cross-tenant gate on every PR |
| Role-Based Access & Revocation | SOC 2 CC6.2 | `ROLE_PERMISSIONS` in `src/auth/tenant.ts`, DB re-check per request | Met | — |
| Periodic Access Reviews | SOC 2 CC6.3 | `generateMonthlyAccessReview()` in `src/security/compliance.ts` | Met | Automate monthly email/WhatsApp digest |
| Append-Only Audit Logging | SOC 2 CC7.2 | DSoR `dsor_audit` (`src/dsor/door.ts`) + `AuditLogStore` (`src/security/compliance.ts`) | Met | — |
| Data Minimization / PII Filtering | GDPR Art. 5(1)(c) | `src/privacy/index.ts`, `docs/personal-data-flows.md` | Partial (Free Plan) | Deploy `privacy-filter` Container on Workers Paid (`standard-1`) before production |
| Retention & Deletion | GDPR Art. 17 | `scripts/delete-company.ts`, `RETENTION_POLICY_DAYS` in `src/security/compliance.ts` | Met | — |
| Backup Restore Verification | SOC 2 A1.2 | `venture/product/docs/restore-drill.md` | Met | Repeat restore drill quarterly |
| Formal Third-Party Pen Test | SOC 2 CC4.1 | Automated Red-Team suite (`evals/redteam/redteam.ts`) only | **Gap** | Schedule independent pen test before 25+ paying firms (Owner: Founder, Target: Q2 2027) |
