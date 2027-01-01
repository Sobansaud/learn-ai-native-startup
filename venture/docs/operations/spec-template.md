# Minimum Feature Spec Template (`venture/docs/operations/spec-template.md`)

Every feature MUST have this filled before Claude Code (or Codex) edits `venture/product/`:
1. **Problem & User Evidence:** Quote >= 2 anonymized customer/pilot requests (`INT-NN` or support log).
2. **Done When:** One measurable acceptance sentence + failing test name.
3. **Failure Cases:** What happens on timeout, bad input, or external API error (`OUTCOME_UNKNOWN`).
4. **Tenant & Privacy Impact:** Which `company_id` RLS table or Step 31 privacy flow is touched.
5. **Cost Impact:** Expected model/runtime cost per 1,000 jobs.
