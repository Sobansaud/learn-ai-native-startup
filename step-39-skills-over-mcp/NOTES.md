Done when: Shared and per-company skills are served over MCP with `Cache-Control: private, no-store`, draft exclusion, owner approval in `audit_logs`, and role-based connection allowlists.

## What I Built
- `venture/product/docs/skills-over-mcp.md` & `src/mcp/skills.ts`: `SkillsOverMcpServer` serving expert-approved `ledger-desk-monthly-close` and tenant-isolated per-company rules.
- Enforced owner approval (`approveCompanySkill` logged to `AuditLogStore`), private caching on all caller-specific responses, and owner-configurable `allowedConnectRoles` at sign-in.

- Tested live in Claude & ChatGPT (`skills.png`): Claude Web did not auto-load Skills over MCP extension yet and fell back to reviewing December 2026 using live MCP tools (`-493.05 USD`, 2 items to review); full skill package also shipped in `venture/plugin/` (Step 40).

## Practice Questions
Practice: 3/10 (30%) on 2026-12-31
Missed: Domain 4 (Building Universal AI Applications: 7/10 missed) — Q1, Q2, Q3, Q4, Q5, Q6, Q10

## Reflection
- Learned: Even a skill *listing* response is tenant-sensitive and must carry `Cache-Control: private, no-store`.
- Hardest part: Deciding which bookkeeping rules belong in the shared skill vs private per-company rules vs server-only DSoR logic.
- Next: Package the plugin and directory listing materials in Step 40.
