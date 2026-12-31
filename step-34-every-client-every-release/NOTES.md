Done when: 40-case connector eval, Promptfoo config, client matrix, 4-level `VERIFICATION.md` with primary-source `oracle.md`, and CI release gate are built and verified.

## What I Built
- `venture/product/evals/connector.jsonl` & `evals/connector/promptfooconfig.yaml`: 40 realistic retail requests covering tools, screens, confirmations, no-tool cases, and cross-tenant refusals.
- `venture/product/docs/client-matrix.md`: Cross-client matrix for Claude Web, Claude Desktop, and ChatGPT with server fallbacks.
- `.github/workflows/ci.yml`: CI gate running `privacy-check`, KSoR admitted-rule check, all Vitest/Node test suites (`run-all`, `steps-21-30`, `steps-31-40`), screen build, and weekly scheduled connector eval.
- `venture/product/docs/verification/oracle.md` & `VERIFICATION.md`: Primary-source business oracle (10 cases) and 4-level verification evidence.

## Practice Questions
Practice: 2/11 (18%) on 2026-12-31
Missed: Domain 4 (Building Universal AI Applications: 9/11 missed) — Q2, Q3, Q4, Q5, Q6, Q8, Q9, Q10, Q11

## Reflection
- Learned: Separating L1/L2 code checks from L3 live MCP oracle and L4 real browser screenshots catches silent client regressions.
- Hardest part: Keeping fallback behavior identical across ChatGPT rich cards and Claude text-only responses.
- Next: Load-test at 10x pilot volume and run backup/incident drills in Step 35.
