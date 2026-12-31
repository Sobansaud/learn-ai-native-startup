# Pricing & Plans — Ledger Desk (`venture/docs/pricing.md`)

Based on Step 36's **\$82.50** (70% margin) price floor and our Step 13 retail discovery interviews.

| Plan | Monthly Base | Included Accepted Closes | Included Entries | Over-Limit Behavior |
| --- | --- | --- | --- | --- |
| **Starter (1 Shop)** | **\$149 / mo** | 1 accepted monthly close | Up to 300 entries | Soft warning at 90%; extra close metered at \$49 |
| **Growth (Multi-Shop, up to 3 shops)** | **\$349 / mo** | 3 accepted monthly closes | Up to 1,200 entries | Dedicated accountant review queue |
| **Unpaid / Expired** | \$0 | 0 | Read-only access to past books | New closes/expenses blocked on server; returns link to `https://ledgerdesk.example/plans` |

- **Accepted-Result Rule:** A monthly close is billed ONLY when the shop owner or designated reviewer approves it (`status: "accepted"`). Rejected closes are never charged.
