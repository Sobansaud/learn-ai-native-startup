# Four Distribution Deliverables — Ledger Desk (`venture/docs/distribution.md`)

One shared core (`ledger-desk` Worker + DSoR + paid check) ships through four distinct deliverables:

| Deliverable | What It Ships | Target Customers | Rules & Review | What It Excludes |
| --- | --- | --- | --- | --- |
| **1. Claude Plugin (`venture/plugin/`)** | Shared skill, `/close-status`, `/open-questions`, `.mcp.json` | Claude Code / Claude Desktop users | Versioned `plugin.json` + `CHANGELOG.md`; no paid logic inside | No ChatGPT UI widgets; no per-company secrets |
| **2. Claude Connector Directory Listing** | Remote `/mcp` server URL + metadata | Claude Web / Team users discovering tools | Anthropic Connectors Directory FAQ (privacy statement, OAuth/auth clarity, reviewer test account) | No direct in-chat payment form |
| **3. ChatGPT App Submission** | Remote `/mcp` server + MCP Apps (`ui://`) review & dashboard cards | ChatGPT Plus/Team/Enterprise retail owners | OpenAI Apps SDK Submission rules (no direct checkout links—link plans info page only; mobile + desktop UI) | No Claude plugin commands |
| **4. Direct Installation by URL** | Raw `https://ledger-desk-staging.cyber-plain.workers.dev/mcp` URL | Contracted pilot shops & accounting firms | Zero directory review delay; admin adds URL directly in workspace | No marketplace discovery |
