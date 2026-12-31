# Approved Generative UI Parts & Fixed Data Queries — Ledger Desk (`venture/product/docs/parts.md`)

Model picks ONLY from these approved parts and fixed query enums. Server validates every layout and fetches all values as the signed-in person.

## Approved Parts (5)
1. **`status_board`**: Shows monthly close status & Step 23 task state across periods/shops.
2. **`comparison`**: Side-by-side spend comparison (suppliers or categories).
3. **`trend`**: Month-over-month expense trend summary.
4. **`action_list`**: Items needing review/approval, each linking directly to the Step 22 review screen.
5. **`kpi_card`**: Single authoritative metric with currency, period, and source status (`OPEN` vs `CLOSED`).

## Fixed Data Query Enums (5)
- `close_progress`
- `spend_by_supplier`
- `monthly_trend`
- `open_questions`
- `period_total`
