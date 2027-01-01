# Growth Loops & Platform Cut-Off Risk (`venture/docs/growth-and-platform-risk.md`)

## Part 1: Growth Loops & Network Effects
- **Accountant Webhook Loop:** Month-end close webhook notifies external accountant -> accountant refers 1–3 other retail clients (measured via referral tag; currently `0` live referrals — pre-launch).
- **Per-Company Learning Loop:** Corrections feed `experience` -> candidate lessons -> faster closes for that shop (strictly per-company, never pooled across tenants).
- **Network Effect Status:** *None yet* (honest assessment; cross-tenant data pooling is forbidden).

## Part 2: Platform Cut-Off Test
- **If Claude/ChatGPT Directory Delisted Us Tomorrow:**
  - Product still runs 100% via **WhatsApp channel + Direct MCP URL + Web API** on our own Cloudflare/Neon accounts.
  - We own customer billing (Stripe) and tenant records (`Neon`).
  - **Model Cut-Off:** Switching primary model from Gemini to Claude/GPT via `ControlPlane` router keeps all 20 edge cases passing because totals and DSoR rules live in TypeScript, not prompts.
