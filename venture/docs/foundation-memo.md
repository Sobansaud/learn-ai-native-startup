# Foundation Memo — Ledger Desk (Step 16)

## Options Compared

1. **Reference Open Stack (Pi Durable in Cloudflare Durable Objects + Workflows + Neon)**
2. **OpenAI Agents SDK in a Durable Object (no built-in turn durability)**
3. **Claude Managed Agents (hosted runtime)**

## Cost Comparison (Step 13 Job Mix: ~1 shop-month = ~326 model items + 1 close summary)

| Foundation | Model / Runtime Estimate per Shop-Month | Durability on Mid-Run Kill | Lock-In | Label |
| --- | --- | --- | --- | --- |
| **Pi Durable + Cloudflare + Neon** | ~$0.08 model (`gemini-2.5-flash`) + ~$2.00 runtime share = **~$2.08/mo** | **PASS** — replays saved tool result; does NOT re-execute completed tool call | Low (any LLM provider) | `estimated` (tokens `measured` in Step 02/06) |
| **OpenAI Agents SDK (raw DO)** | ~$0.08–$0.30 model + ~$2.00 runtime share = **~$2.08–$2.30/mo** | **FAIL (raw)** — loses in-flight run state on kill and restarts from step 1 unless custom checkpoints are added | Low | `estimated` (behavior tested in `src/foundation-compare.ts`) |
| **Claude Managed Agents** | $0.08/active session hr (say 0.5 hr = $0.04) + Anthropic tokens (~$0.80–$1.50/mo) + zero infra care = **~$0.84–$1.54/mo** | **PASS** (managed by Anthropic) | **High** (Claude models only) | `estimated` (published rate card: $0.08/active hr) |

> **Honesty Note:** Live cloud deployment of Pi Durable & `@openai/agents` npm packages was skipped locally due to low C: drive disk space (`ENOSPC`); crash/replay semantics are verified in `venture/product/test/run-all.ts` via `src/foundation-compare.ts`.

## Economy Model Score (Step 06 Reference)

- `gemini-2.5-flash`: **11/15 open passed** (all answered open cases passed; 4 hit free-tier 429), **1/5 held-out passed** (2 hit 429, 2 safely escalated to `NEEDS_REVIEW`), avg **$0.000207/case** (`measured`).

## Decision (Founder)

**Choose the Open Reference Stack: Pi Durable + Cloudflare Workflows + Neon Postgres.**
- **Why:** Best model independence (lets us run Gemini free/low-cost or swap providers via evals), database-enforced tenant isolation via forced RLS, and native compatibility with Steps 18–23 (MCP Apps + Workflows + Durable Objects).
- **What would change this decision:** If solo operations overhead exceeds 5 hrs/week on a small (<20 shop) pilot, reconsider **Claude Managed Agents** for zero runtime ops.
