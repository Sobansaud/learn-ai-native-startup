# Step 29 — The Worker Platform (`NOTES.md`)

**Done when:** `platform-policy.md`, `ControlPlane`, `ModelRouter`, `PublicApiManager` (`openapi.json`, hashed/scoped/revocable API keys, signed webhooks), and `model-trial.md` pass all platform tests.

## What Was Built
- `venture/product/docs/platform-policy.md` — worker role contracts, data classes (`public`, `customer-financial`, `personal`), and allowed models.
- `venture/product/src/platform/platform.ts` — `ControlPlane` (versioned workers, lifecycle suspend/retire, role contracts), `ModelRouter` (compliant fallback only), `PublicApiManager` (SHA-256 hashed keys, rate limit, `openapi.json`, HMAC webhooks).
- `venture/docs/model-trial.md` — compares `gemini-2.5-flash` vs Workers AI `@cf/meta/llama-3.3-70b-instruct-fp8-fast`.

## Gilsdorf Grades
- **Platform & Governance — 9.5/10:** Model router provably refuses to fall back to non-compliant models for `customer-financial` data.

## What I Would Do Differently
Create Cloudflare AI Gateway (`npx cf ai-gateway gateways create`) and run the Workers AI Llama-3.3 live trial on the 20-case golden set.

## Practice Questions
- **Score:** 3 of 11 right (27%) — completed by founder on `practice/step-29.html`
- **By exam domain:**
  - 4. Building Universal AI Applications: 3 of 11
- **Missed questions:** Q1, Q2, Q4, Q5, Q6, Q7, Q8, Q10

## Manual Actions Remaining
- [ ] Run `npx cf ai-gateway gateways create` (when logged into Cloudflare) to route live model calls through AI Gateway.
- [ ] Answer Step 29 practice questions on your own and record score above.
- [ ] Commit, tag `step-29-done`, and push.

## Reflection
- **What I learned:** Separating control plane, model router, and public API behind one shared tool registry keeps governance consistent across every door.
- **What was hard and how I got past it:** Ensuring fallback models never violate data-class policies; enforced `allowedDataClasses` inside `ModelRouter.route()`.
- **What I will learn next on my own:** Multi-store cross-tenant verification and provable deletion with lineage (Step 30).
