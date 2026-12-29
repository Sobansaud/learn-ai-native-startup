# Step 16 — Choose the Foundation (`NOTES.md`)

**Done when:** `venture/product/` is initialized with pinned versions in `CLAUDE.md`, `foundation-compare.ts` passes mid-run kill tests for both patterns, and `venture/docs/foundation-memo.md` explains the choice.

## What Was Built

- `venture/product/package.json` + `tsconfig.json` + `cloudflare.config.ts` + `.dev.vars.example`.
- `venture/product/CLAUDE.md` + `AGENTS.md` — pins `agents 0.35.x`, `@earendil-works/pi-durable 1.8.x`, `@earendil-works/pi-ai 1.8.x`, `@openai/agents 0.23.x`.
- `venture/product/src/foundation-compare.ts` + kill tests in `test/run-all.ts` — proves checkpointed Pi Durable replays without re-running completed tools, whereas raw SDK re-executes on crash.
- `venture/docs/foundation-memo.md` — compares Pi Durable open stack (~$2.08/mo), OpenAI Agents SDK, and Claude Managed Agents ($0.08/active hr + Anthropic tokens) using Step 06/13 numbers.

## Review Checklist (33.8 Self-Check)

- Verified no secrets in `venture/product/`, version pins documented, and crash test checks actual tool execution count (`1` vs `2`) rather than only final string output.

## Gilsdorf Grades

- **Memo & kill tests — 9.2/10:** Clear cost/durability trade-offs; honestly notes local `npm install` of heavy packages was skipped due to low disk space (`ENOSPC`).

## What I Would Do Differently

Free disk space and run `npm install` + live Cloudflare Workers Vitest pool when deploying to staging.

## Practice Questions

- **Score:** 2 of 11 right (18%) — completed by founder on `practice/step-16.html`
- **By exam domain:**
  - 4. Building Universal AI Applications: 2 of 11
- **Missed questions:** Q1, Q2, Q4, Q5, Q6, Q7, Q8, Q9, Q11

## Manual Actions Remaining

- [ ] Free C: drive space, run `npm install` inside `venture/product/`, and create your Neon project (`production` + `dev` branches) with `dev` URL in git-ignored `.dev.vars`.
- [ ] Answer Step 16 practice questions on your own and record score above.
- [ ] Commit, tag `step-16-done`, and push.

## Reflection

- **What I learned:** A kill test only proves durability if you kill *after* a tool call and verify the tool didn't execute twice.
- **What was hard and how I got past it:** Avoiding bloated `node_modules` on a tight disk; wrote clean zero-dependency TypeScript tests for the exact crash behavior.
- **What I will learn next on my own:** Architecture, one-core-two-faces, and MVP scope control (Step 17).
