# Subprocessors — Ledger Desk (`venture/docs/security/subprocessors.md`)

| Subprocessor | Role | Data Processed | Location / Region | Trust / Privacy Docs |
| --- | --- | --- | --- | --- |
| **Cloudflare, Inc.** | Worker runtime, Durable Objects, Workflows, AI Gateway, Containers | Encrypted request payloads, job state, gateway metadata (7-day TTL) | Global Edge / US-EU | [Cloudflare Trust Hub](https://www.cloudflare.com/trust-hub/) |
| **Neon, Inc.** | Managed PostgreSQL + pgvector | Ledger entries, `case_records`, `dsor_audit`, `passages`, `audit_logs` | Singapore (`ap-southeast-1`) | [Neon Security](https://neon.com/docs/security/security-overview) |
| **Google (Gemini API)** | Primary inference model via AI Gateway | Masked categorization text & queries (paid/non-training terms in production) | US / Global | [Google Cloud Privacy](https://cloud.google.com/terms/cloud-privacy-notice) |
| **Anthropic** | Model provider (evals & optional routing) | Masked categorization / review prompts | US | [Anthropic Trust Center](https://trust.anthropic.com/) |
| **OpenAI** | Model provider (optional routing) | Masked prompts | US | [OpenAI Trust Portal](https://trust.openai.com/) |
| **Stripe, Inc.** | Billing & metered invoicing | Company billing contact, accepted-result counts (no ledger contents) | US / Global | [Stripe Privacy](https://stripe.com/privacy) |
| **Meta Platforms (WhatsApp Cloud API)** | Customer messaging channel | WhatsApp messages & phone numbers for linked users | Global | [WhatsApp Business Privacy](https://www.whatsapp.com/legal/business-data-processing-terms) |

*Note: Our Step 31 Privacy Filter (`openai/privacy-filter`) runs on our own infrastructure (Cloudflare Container `standard-1` in production), so it is NOT a third-party subprocessor.*
