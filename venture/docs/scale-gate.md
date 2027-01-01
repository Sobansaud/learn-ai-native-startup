# Scale Gate, Three Questions & Capstone Traction — Ledger Desk (`venture/docs/scale-gate.md`)

## 1. The Scale Gate
| Criterion | Evidence | Status |
| --- | --- | --- |
| **Company runs without founder in the loop** | `bottleneck-map.md`, `src/ops/internal-workers.ts` (`support_triage`, `renewal_tracker`), `weekly-brief.ts` | Built & tested (live 5-day week away scheduled) |
| **Moat holds** | `test/edge-cases/suite.ts` (20 cases), `src/dsor/qbo-adapter.ts`, `venture/docs/moat.md` | **Pass** |
| **Earns more than it costs & keeps improving** | `unit-economics.md` (83.4% C1), `learning-report.md` (11.7x ROI), `financial-model.ts` (17-shop break-even) | **Pass** |

## 2. The Three Questions (`three-questions.md`)
1. **What should an AI-native startup build?** A **Universal AI Application** — Ledger Desk's shared core serving both a standalone WhatsApp/Workflow AI Worker and Claude/ChatGPT MCP Apps (`src/index.ts`, `src/mcp/server.ts`).
2. **How should it build it?** Durable Workers + Workflows + **KSoR** (`venture/ksor/`), **SSoR** (`src/ssor/case-file.ts`), and **DSoR** (`src/dsor/door.ts`) under Forced RLS (`migrations/0002..0004`).
3. **How does it enter an incumbent-dominated market?** **The Piggyback Protocol Pivot (PPP)** — piggyback on Claude/ChatGPT directories (`venture/plugin/`) and QuickBooks (`qbo-adapter.ts`), standardize behind the DSoR port, and pivot on measured CAC triggers (`moat.md`).

## 3. Five Tests of a Universal AI Application
1. Works in Claude & ChatGPT (`step-21..23`, `step-32`, `step-34`, `step-38`, `step-39` screenshots).
2. Works as standalone AI Worker with no AI app open (`WhatsAppChannel`, `MonthlyCloseEngine`).
3. One shared core (`TOOL_REGISTRY`, `DsorDoor`, `resolveTenantContext`, `PrivacyService`, `DocumentSearchStore`).
4. Founder owns business logic, KSoR/SSoR/DSoR, Neon DB, Cloudflare Worker, and customer relationships.
5. Cross-tenant suite passes across every store and channel (`test/cross-tenant/suite.ts`, `steps-21-30.ts`, `steps-31-40.ts`, `steps-41-51.ts`).

## 4. Honest Traction Report (`traction.md`)
- **Paying customers:** 0 live paying shops closed yet (pre-launch / synthetic `demo_bakery` + discovery interviews completed; live outreach experiments `01–03` queued).
- **Verified code & tests:** 100% of product, security, privacy, search, billing, GenUI, learning, QBO adapter, SSO, and financial model suites passing.
