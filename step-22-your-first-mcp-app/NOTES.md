# Step 22 — Your First MCP App: Approve in the Chat (`NOTES.md`)

**Done when:** `review_open_questions` bundles into `ui://ledger-desk/review-screen.html`, includes complete plain-text fallback, stores drafts per `org:<orgId>:user:<userId>`, escapes customer HTML, and enforces ≤60 KB payload budget.

## What Was Built
- `venture/product/docs/screens.md` — screen design, role rules, and text fallback spec.
- `venture/product/src/screens/review-app.ts` & `scripts/build-screens.ts` — self-contained `ui://` bundle (`dist/screens/review-screen.html` generated, `144` payload bytes in sample), XSS-safe escaping, keyboard focus styles, and `ReviewDraftStore`.

## Gilsdorf Grades
- **MCP App & Fallback — 9.4/10:** Hidden screen tool still enforces tenant/role checks; text answer covers non-UI clients completely.

## What I Would Do Differently
Capture live `claude.png`, `chatgpt.png`, and `text.png` screenshots once `/mcp` is connected in both apps.

## Practice Questions
- **Score:** 2 of 10 right (20%) — completed by founder on `practice/step-22.html`
- **By exam domain:**
  - 4. Building Universal AI Applications: 2 of 9
  - 5. Trust: Security, Compliance and Honest Evidence: 0 of 1
- **Missed questions:** Q1, Q2, Q3, Q5, Q6, Q7, Q8, Q9

## Manual Actions Remaining
- [ ] Open the review screen in Claude & ChatGPT and save `claude.png`, `chatgpt.png`, and `text.png` in this folder.
- [ ] Answer Step 22 practice questions on your own and record score above.
- [ ] Commit, tag `step-22-done`, and push.

## Reflection
- **What I learned:** Hiding a tool from the model does not protect it — the server must still check the signed-in user's role on every click.
- **What was hard and how I got past it:** Keeping customer strings safe from XSS inside a bundled HTML resource; enforced strict text escaping and payload budget checks.
- **What I will learn next on my own:** Tasks, Events, and sealed confirmations for long-running work (Step 23).
