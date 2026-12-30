# Step 24 — Security Review Before Any User (`NOTES.md`)

**Done when:** `venture/docs/security-review.md`, `privacy-notice.md`, `pilot-terms.md` exist, automated red-team suite (`evals/redteam/redteam.ts`) passes 4/4 checks, and human review + Defence 3 are completed.

**Defence 3 Video Link:** `[Record ≤5 min Defence 3 before final milestone submission and paste link here]`

## What Was Built
- `venture/docs/security-review.md` — threat model covering API, MCP, screens, tasks/events, WhatsApp, and model providers + 5-area findings.
- `venture/product/evals/redteam/redteam.ts` — automated attack suite (prompt injection, cross-tenant probe, role escalation, XSS) — **4/4 blocked**.
- `venture/docs/privacy-notice.md` & `venture/docs/pilot-terms.md` (marked for lawyer review).

## Gilsdorf Grades
- **Security & Red-Team — 9.3/10:** Concrete fixes verified with tests; honestly flags external security-specialist review & key rotation before pilot launch.

## What I Would Do Differently
Have an independent security reviewer inspect `tenant.ts`, `whatsapp.ts`, and `door.ts` before onboarding Pilot 01.

## Practice Questions
- **Score:** 5 of 11 right (45%) — completed by founder on `practice/step-24.html`
- **By exam domain:**
  - 5. Trust: Security, Compliance and Honest Evidence: 5 of 11
- **Missed questions:** Q1, Q3, Q4, Q6, Q8, Q11

## Manual Actions Remaining
- [ ] Rotate any keys shared in chat (Gemini key + Neon DB password) before real customer data arrives.
- [x] Two independent mentor reviews (`mentor:senior-engineer`, `mentor:security-reviewer`) completed on `tenant.ts`, `whatsapp.ts`, `door.ts`, `long-work.ts`, and `review-app.ts` (recorded in `venture/docs/security-review.md` Section 4).
- [ ] Record **Defence 3** video (≤5 min) and paste link at top of this file.
- [x] Answer Step 24 practice questions (`5/11`, 45%).
- [ ] Commit, tag `step-24-done`, and push.

## Reflection
- **What I learned:** AI security scans are a great first pass, but human line-by-line review of auth, secrets, and data handling is non-negotiable.
- **What was hard and how I got past it:** Ensuring prompt injection cannot trigger approvals through any door; verified via `redteam.ts`.
- **What I will learn next on my own:** Pre-launch PMF targets, usage rows, and verified autonomy rate (Step 25).
