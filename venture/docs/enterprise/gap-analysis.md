# Enterprise Procurement Gap Analysis (`venture/docs/enterprise/gap-analysis.md`)

Evaluated across three target account segments (multi-branch retail chains 10–25 shops, regional accounting practices 20–50 clients, franchise groups):

| Requirement | Have Today | Gap / Plan | Priority |
| --- | --- | --- | --- |
| **SSO (OIDC / SAML) per organization** | `src/auth/sso.ts` Better Auth org-bound SSO | Deploy live IdP test config | **Met** |
| **SLA (99.5% WD5 closes)** | Backed by `service-levels.md` & `load-report.md` | Publish quarterly SLA report | **Met** |
| **Security Pack & Subprocessors** | `venture/docs/security/*` | Independent pen test scheduled pre-25 firms | Open Gap (dated) |
| **Dedicated Sandbox for Prospect Team** | `demo_bakery` + nightly reset in `src/auth/sso.ts` | Add self-serve reset button in web UI | **Met** |
