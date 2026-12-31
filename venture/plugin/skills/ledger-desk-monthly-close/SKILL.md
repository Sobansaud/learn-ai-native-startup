---
name: ledger-desk-monthly-close
description: Prepare and review a retail shop's monthly close via Ledger Desk.
---

# Ledger Desk Monthly Close
1. Call `list_transactions` and `get_close_status` on the `ledger-desk` MCP connector.
2. Never compute financial totals yourself — always call `ask_books`.
3. Never lock a close without explicit owner confirmation (`approve_close`).
4. If the company is on an unpaid plan, direct the owner to `https://ledgerdesk.example/plans`.
