# Company Story, Investor/Partner Memo & Data Room (`venture/docs/story/memo.md`)

> Every claim below links directly to verified files in `venture/`. Unvalidated live metrics are explicitly marked as pre-launch / synthetic.

- **Problem (`venture/docs/problem.md`):** Independent 1–3 shop retailers close books weeks late and spend \$150–\$300/mo on manual bookkeeping.
- **Solution (`venture/docs/universal-ai-application.md`):** Ledger Desk — one shared core with two faces (standalone WhatsApp/Web AI Worker + Claude/ChatGPT MCP App & Plugin).
- **Evidence & Product:**
  - 20 KSoR accounting rules (`venture/ksor/knowledge/rules/`)
  - DSoR governed door (`src/dsor/door.ts`) + QuickBooks Online adapter (`src/dsor/qbo-adapter.ts`)
  - Step 31 Privacy Filter (`evals/privacy/run-eval.ts`: 99.5% precision / 100% recall on 105 synthetic texts)
  - 10x burst load test (`docs/load-report.md`: 50 concurrent companies, 0 leaks)
- **Unit Economics (`venture/docs/unit-economics.md` & `finance/plan.md`):** Starter **\$149/mo**, Contribution I **\$124.25 (83.4%)**, break-even at **17 shops**.
- **Data Room Index:** `docs/security/*`, `docs/unit-economics.md`, `docs/moat.md`, `docs/launch-gate.md`, `docs/scale-gate.md`, `venture/product/docs/VERIFICATION.md`.
- **Next Programmes (`next.md`):** [Part II: Ambient AI Workers](https://github.com/panaversity/learn-ambient-ai-workers), Cloudflare Workers Startup Program, Anthropic/OpenAI Startup Credits, and local accounting partner co-selling.
