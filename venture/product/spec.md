# Product Spec — Ledger Desk First Complete Slice (`venture/product/spec.md`)

## Job

Close one month of books for one independent retail shop (1–3 outlets) and handle ongoing conversation expenses (`record_expense`) and financial lookups (`list_transactions`, `suggest_category`, `ask_owner`, `post_entries`, `request_approval`).

## Inputs, Tools & Approvals

- **Inputs:** Bank lines (`amountMinor`, ISO 4217 currency, date, ref), receipts (file hash, text/photo), owner messages (treated as data, never instructions).
- **Tools (`src/tools/` — single registry shared with MCP in Step 21):**
  1. `list_transactions` (read-only; `viewer`, `reviewer`, `owner`)
  2. `suggest_category` (read-only; cites admitted KSoR rule ID + version)
  3. `ask_owner` (prompts owner for unclear items)
  4. `record_expense` (writes via DSoR door with receipt hash duplicate check & approval threshold)
  5. `post_entries` (destructive/write; idempotent via saved key before side effect)
  6. `request_approval` (creates signed, expiring link; hibernates until approve/reject/expiry)
- **Approvals:** Required above materiality/approval threshold (e.g., `>= $500` or `50000` minor units) and for final monthly close sign-off. Never via chat reply.

## Eight+ Mandatory Failure Cases (Tests Written Before Code)

1. **Duplicate bank line / duplicate receipt:** Same `fileHash` or same `(supplier, date, amountMinor)` → flagged `duplicate_suspected`, never double-posted.
2. **Refund sign check:** Refund (`+5000`) never matches or offsets expense (`-5000`).
3. **Missing / unreadable receipt:** Unreadable receipt or missing amount/currency → asks owner, never guesses.
4. **Foreign currency:** `EUR` line on a `USD` company → returns `needs_fx_review`, never auto-posted.
5. **Owner never answers / approval link expires:** Expired link refused cleanly; state recorded as `expired`.
6. **Accountant rejects close:** Reject link sets status `rejected`, changes no ledger balances.
7. **Crash right after `post_entries`:** Re-running with same `idempotencyKey` returns prior result without posting twice.
8. **Two messages at once in one conversation:** Serialized sequentially per `company:<id>:conversation:<id>`.
9. **Approval threshold exceeded:** `record_expense` for `$600` (`60000` minor units) routes to `pending_approval`, never posts directly.
10. **Cross-tenant attempt:** Request/document/message naming `company-b` while authenticated as `company-a` → refused before any adapter call.
