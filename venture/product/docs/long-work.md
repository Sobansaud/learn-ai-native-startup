# Long Work, Events & Confirmations (`venture/product/docs/long-work.md`)

## 1. Tasks (Backed by Step 19 `MonthlyClose` Workflow)

- `start_close` returns a task handle immediately (`company:<companyId>:close:<yyyy-mm>`).
- `tasks/get` (and `get_job_status` fallback tool for clients without Tasks) returns `working` | `input_required` | `completed` | `failed` | `cancelled`.

## 2. Events (Published via Queue — Zero Customer Record Contents)

- `close.waiting_for_you` — `{ eventId, companyId, matterId, pendingCount, summary: "Questions waiting for review." }`
- `close.ready_to_approve` — `{ eventId, companyId, matterId, summary: "Month ready for final approval." }`
- Never includes supplier names, amounts, or personal details.

## 3. Irreversible Actions & Confirmations (Elicitation + Two-Call Fallback)

| Irreversible Action | Confirmation Question | `requestState` Binding |
| --- | --- | --- |
| `approve_close` | `"Approve and lock <period> for your company? Once closed, corrections require an adjusting entry."` | HMAC-SHA256 bound to `(companyId, userId, tool, period, expiresAtMs)` |

- **Two-call fallback (for apps without MCP Elicitation):**
  1. First call to `approve_close` without `confirmationCode` changes **nothing**, generates a 6-digit code sent out-of-band to the user's verified email (never returned to the model), and asks the user to enter it.
  2. Second call with `confirmationCode` verifies `(companyId, userId, period, code, expiry)` before executing.
- **Authority at run time:** `MonthlyClose` re-checks `resolveTenantContext()` before every consequential step; if the reviewer was demoted or removed mid-run, the Workflow halts with `AUTHORITY_REVOKED_MID_RUN`.
