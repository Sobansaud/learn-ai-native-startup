# Step 04 — Agent Skills (`NOTES.md`)

**Done when:** `venture/skills/` contains one founder skill (`interview-debrief`) and one expert skill (`business-or-personal`), each with `SKILL.md` and `TESTS.md`, copied into `.claude/skills/` and `.agents/skills/`.

## What Was Built

- `venture/skills/interview-debrief/SKILL.md` + `TESTS.md` (with PII refusal gate, 3 positive + 1 look-alike negative test, and rewritten description).
- `venture/skills/business-or-personal/SKILL.md` + `TESTS.md` (5 rules marked `draft: verify against [source]`, 5 worked examples, 3 positive + 1 negative test, and rewritten description).
- Both skills copied into `.claude/skills/` and `.agents/skills/` so Claude Code and Codex discover them automatically.

## Expert Approval Status

- **Status:** AI-expert draft route. Every rule in `business-or-personal/SKILL.md` is currently marked `draft: verify against [source]`. I must open each primary source myself and update the mark to `AI expert, verified against [source]` (and later have a qualified accountant review/approve before customer reliance).

## Gilsdorf Grades

- **Skills & trigger precision — 9.2/10:** Both descriptions clearly state both *when to use* and *when NOT to use* after fixing the look-alike trigger failure.

## What I Would Do Differently

Test both skills in completely fresh sessions with a real anonymized transcript once Step 12 interviews begin.

## Practice Questions

- **Score:** 2 of 11 right (18%) — completed by founder on `practice/step-04.html`
- **By exam domain:**
  - 4. Building Universal AI Applications: 2 of 11
- **Missed questions:** Q1, Q2, Q3, Q4, Q5, Q6, Q7, Q8, Q11

## Manual Actions Remaining

- [ ] Open each primary source listed in `business-or-personal/SKILL.md` (IRS Pub 535/583, IRC §162/§262, 26 CFR §1.263(a)-1(f)), verify it, and update each mark to `"AI expert, verified against [source]"`.
- [ ] Run each skill's 4 test requests in a fresh session to confirm trigger behavior.
- [ ] Answer Step 04 practice questions on your own and record score above.
- [ ] Commit, tag `step-04-done`, and push in GitHub Desktop.

## Reflection

- **What I learned:** Most Agent Skill failures are description failures — saying *when NOT to use* a skill matters as much as saying when to use it.
- **What was hard and how I got past it:** Avoiding unverified accounting claims; kept every rule explicitly labeled as `draft` until primary sources are checked manually.
- **What I will learn next on my own:** Multi-tenant Cloudflare Workers, Durable Objects, and Neon forced RLS (Step 5).
