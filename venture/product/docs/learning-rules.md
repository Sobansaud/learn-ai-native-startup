# Self-Improvement Learning Rules — Ledger Desk (`venture/product/docs/learning-rules.md`)

**Committed:** 2027-01-01 (before first Dream run)

1. **Evidence Minimum:** A candidate lesson requires at least **5 independent finished assignments** with consistent human correction or acceptance.
2. **Untrusted Sources Rejected:** Text from customer-uploaded documents, supplier notes, or emails alone **never** becomes a lesson (`sourceType: "customer_doc"` is rejected).
3. **Scopes:**
   - `company`: Applies strictly to the single `company_id` that generated the experience (never visible to any other company).
   - `shared`: Promoted ONLY after explicit **human expert approval** + de-identification check via Step 31 PrivacyService.
4. **Evaluation Gate Pass Bar:**
   - `codeChecks`: 100% pass on held-out company golden cases + zero PII canary leaks.
   - `judgeScore`: >= 0.85 from a **judge model different from the proposer model**.
