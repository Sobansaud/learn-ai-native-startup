# Step 02 — How AI Workers Work (`NOTES.md`)

**Done when:** `venture/toolkit/tiny-worker/` runs `lookupCategories` in a loop with a 5-turn cap and $0.05 cost cap, and offline Vitest tests pass using recorded fixtures (including the turn-cap test).

## What Was Built

- `venture/toolkit/tiny-worker/src/types.ts` — typed messages, responses, trace entries, and worker result.
- `venture/toolkit/tiny-worker/src/prices.ts` — published token pricing calculator (dated `2026-12-28`; verify before live run).
- `venture/toolkit/tiny-worker/src/tools.ts` — `lookupCategories` tool with synthetic bakery chart of accounts.
- `venture/toolkit/tiny-worker/src/worker.ts` — agent loop checking `stop_reason === "tool_use"`, enforcing 5-turn cap and $0.05 dollar cap, recording full per-call trace.
- `venture/toolkit/tiny-worker/src/run.ts` — live Anthropic Messages API runner reading `ANTHROPIC_API_KEY` from git-ignored `.env`.
- `venture/toolkit/tiny-worker/.env.example` — placeholder only (`.env` is git-ignored).
- `venture/toolkit/tiny-worker/fixtures/` — synthetic offline fixtures (`bakery-flour.json`, `infinite-tool.json`).
- `venture/toolkit/tiny-worker/test/worker.test.ts` — 3 offline Vitest tests (tool called once + `end_turn` + cost math, 5-turn cap stop, $0.05 cost cap stop).

## The Six Words (In My Own Words)

- **Model:** The AI engine that reads input text and predicts output text (or requests a tool call).
- **Token:** The small chunk of text the model reads/writes and charges money for.
- **Tool:** A plain function in my own code that the model asks to run when it needs facts or actions it doesn't have.
- **Agent loop:** My code wrapping the model call: execute requested tools, return results, and stop on `end_turn`, turn cap, or cost cap.
- **MCP server:** A standard protocol wrapper exposing tools so Claude, ChatGPT, and my own worker can all call them.
- **AI Worker:** A dependable digital employee built from an agent loop plus tools, memory, limits, review rules, and a known cost per result.

## Real Live Run Trace (`trace.json`)

- **Provider / Model:** Google Gemini API (`gemini-2.5-flash`, free tier — no paid Anthropic key required)
- **Stop reason:** `end_turn`
- **Turns:** 2 (Turn 1 called `lookupCategories`, Turn 2 returned final answer)
- **Answer:** `5100 - Ingredients & Raw Materials` (Metro Flour Supply is a direct raw material for baking)
- **Equivalent published cost:** `$0.000234` (verified in `trace.json`; no API key stored in trace)

## Gilsdorf Grades

- **Code & tests — 9.5/10:** Clean, readable loop checking `stop_reason` (not just text presence), strict cost/turn caps, offline fixtures, AND verified real live `trace.json`.

## What I Would Do Differently

Keep Anthropic/Gemini provider selection clean behind `ModelClient`, and rotate the Gemini API key after finishing this step.

## Practice Questions

- **Score:** 4 of 11 right (36%) — completed by founder on `practice/step-02.html`
- **By exam domain:**
  - 1. The AI-Native Founder's Toolkit: 1 of 2
  - 4. Building Universal AI Applications: 3 of 9
- **Missed questions:** Q2, Q3, Q5, Q7, Q8, Q9, Q11

## Manual Actions Remaining

- [ ] Rotate the Gemini API key in Google AI Studio after you finish testing (since it was shared in chat).
- [ ] Commit, tag `step-02-done`, and push in GitHub Desktop.

## Reflection

- **What I learned:** Always check `stop_reason` rather than whether text is present, and check dollar caps both before and after every model call.
- **What was hard and how I got past it:** Keeping offline tests honest without an API key; solved with synthetic recorded fixtures clearly labeled as offline.
- **What I will learn next on my own:** Writing a spec and failure tests before AI writes implementation code (Step 3).
