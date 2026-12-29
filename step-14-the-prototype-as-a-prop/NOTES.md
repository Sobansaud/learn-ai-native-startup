# Step 14 — The Prototype as a Prop (`NOTES.md`)

**Done when:** `venture/docs/solution-concept.md` defines the core interaction, `venture/prototype/` runs locally on synthetic data only, and 5 real prototype sessions are recorded in `venture/evidence/prototype-sessions.md`.

## What Was Built

- `venture/docs/solution-concept.md` — Version 1 defining the 3-question owner exception interaction and what is deliberately left out.
- `venture/prototype/index.html` + `README.md` — zero-dependency, offline mobile-friendly prop using synthetic bakery data only.
- `venture/evidence/prototype-sessions.md` — structured session template (`0 / 5` completed; awaiting real owners).

## Predictions (Written Before Real Sessions)

1. Most owners will tap choices cleanly on phone buttons, **but** will hesitate on "Owner's Drawing (Personal)" wording and ask what it means in plain language.
2. At least 2 of 5 owners will try to attach or mention a WhatsApp photo instead of typing a 1-line note.

## Gilsdorf Grades

- **Prop discipline — 9.3/10:** Zero database, zero auth, zero scope creep — focused strictly on the 60-second exception interaction.

## What I Would Do Differently

Open `venture/prototype/index.html` on my own phone and watch owners' thumbs and hesitations silently without explaining buttons.

## Practice Questions

- **Score:** 3 of 10 right (30%) — completed by founder on `practice/step-14.html`
- **By exam domain:**
  - 2. Idea Validation and Customer Discovery: 2 of 9
  - 5. Trust: Security, Compliance and Honest Evidence: 1 of 1
- **Missed questions:** Q1, Q2, Q4, Q5, Q6, Q8, Q10

## Manual Actions Remaining

- [ ] Show `venture/prototype/index.html` to 5 real shop owners (using `consent.md` first) and log observed behavior vs opinions in `venture/evidence/prototype-sessions.md`.
- [ ] Update `venture/docs/solution-concept.md` to Version 2 based on what they actually did.
- [ ] Answer Step 14 practice questions on your own and record score above.
- [ ] Commit, tag `step-14-done`, and push.

## Reflection

- **What I learned:** A prototype in the Idea stage is a prop to observe real behavior, not an excuse to build auth and databases early.
- **What was hard and how I got past it:** Keeping the prop minimal; built a single self-contained HTML file that runs offline in seconds.
- **What I will learn next on my own:** Making an evidence-based Idea Gate decision (Step 15).
