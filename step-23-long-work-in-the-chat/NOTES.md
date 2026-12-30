# Step 23 — Long Work in the Chat: Tasks, Events and Confirmations (`NOTES.md`)

**Done when:** `LongWorkManager` handles `start_close` tasks + `get_job_status` fallback, company-scoped events with zero PII, HMAC-sealed `requestState` elicitation, two-call email code fallback, and mid-run demotion checks.

## What Was Built
- `venture/product/docs/long-work.md` — task/event/confirmation inventory & client fallbacks.
- `venture/product/src/mcp/long-work.ts` — `LongWorkManager` passing all replay, expiry, wrong-user, two-call fallback, and mid-run demotion tests.

## Gilsdorf Grades
- **Long Work & Confirmations — 9.5/10:** Irreversible `approve_close` cannot be bypassed by a model guessing `confirmed: true`, and mid-run role removal halts execution.

## What I Would Do Differently
Test client matrix fallbacks (`get_job_status` and two-call code) directly inside Claude and ChatGPT and save `claude.png` / `chatgpt.png`.

## Practice Questions
- **Score:** 1 of 10 right (10%) — completed by founder on `practice/step-23.html`
- **By exam domain:**
  - 4. Building Universal AI Applications: 1 of 10
- **Missed questions:** Q2, Q3, Q4, Q5, Q6, Q7, Q8, Q9, Q10

## Manual Actions Remaining
- [ ] Run a task + confirmation in Claude & ChatGPT, note which fallbacks were used, and save `claude.png` & `chatgpt.png`.
- [ ] Answer Step 23 practice questions on your own and record score above.
- [ ] Commit, tag `step-23-done`, and push.

## Reflection
- **What I learned:** Binding `requestState` with HMAC to company, user, tool, arguments, and expiry stops cross-user or stale replays.
- **What was hard and how I got past it:** Designing a clean fallback for apps without elicitation; implemented out-of-band two-call confirmation.
- **What I will learn next on my own:** Security threat modeling, automated red-teaming, and Defence 3 (Step 24).
