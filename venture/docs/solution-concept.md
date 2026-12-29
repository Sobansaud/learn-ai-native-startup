# Solution Concept — Ledger Desk (Version 1, Pre-Sessions)

## 1. The Solution in One Paragraph

Every week, Ledger Desk imports a small retail shop's bank lines and receipts, automatically matches clear entries, flags unclear ones using approved accounting rules, and sends the shop owner **3 short plain-English questions** (e.g., on their phone). Once the owner taps answers, the worker completes the draft close package, a qualified accountant checks and signs it by working day 5, and the owner receives a one-page profit, cash, and exception summary.

## 2. The One Core Interaction (Tested by the Prop)

**Answering unclear-transaction questions in under 60 seconds:** the owner sees 3 flagged bank lines on a mobile-friendly card, picks *Business Expense*, *Owner's Drawing (Personal)*, or *Needs Receipt* (with an optional 1-line note), and watches the monthly close progress move to **"Ready for Accountant Review."**

## 3. What the Prop Deliberately Leaves Out

- No sign-in or Better Auth (added in Step 20).
- No database or Neon Postgres (added in Step 16–18).
- No real bank feeds, QuickBooks/Xero API, or PDF export.
- No cloud deployment — runs locally in any browser from synthetic data.

## 4. Version 2 (Pending 5 Real Sessions)

Update this section after observing **5 real shop owners** use `venture/prototype/index.html` and recording behavior (not opinions) in `venture/evidence/prototype-sessions.md`.
