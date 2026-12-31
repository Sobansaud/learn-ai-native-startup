Done when: Framework review maps Ledger Desk controls with honest gaps, audit logging + access reviews + retention are tested, and security/subprocessor/questionnaire docs are in the repo.

## What I Built
- `venture/docs/security/framework-review.md`: Mapped SOC 2 Type I / GDPR controls to exact files, explicitly stating this is preparation (not certification or legal advice), with external pen test marked as an open gap.
- `venture/docs/security/security-page.md`, `subprocessors.md`, `questionnaire.md`: Plain-language buyer docs describing the Privacy Filter by its measured recall (never as anonymization) and linking all subprocessors.
- `venture/product/src/security/compliance.ts`: Append-only `AuditLogStore` (owner-only read) for sign-ins, role changes, exports, deletions, and skill approvals; `generateMonthlyAccessReview`; `RETENTION_POLICY_DAYS`.
- Updated `venture/product/docs/deploy.md` to require security-doc currency checks on every release.

## Practice Questions
Practice: 3/11 (27%) on 2026-12-31
Missed: Domain 5 (Trust: Security, Compliance and Honest Evidence: 8/11 missed) — Q1, Q3, Q4, Q5, Q6, Q7, Q9, Q10

## Reflection
- Learned: Keeping DSoR financial audit separate from `audit_logs` (sign-ins/roles/exports) avoids duplicate conflicting ledgers.
- Hardest part: Being disciplined about marking uncompleted items (like external pen test) as open gaps instead of claiming done.
- Next: Automate connector evals across Claude and ChatGPT in Step 34.
