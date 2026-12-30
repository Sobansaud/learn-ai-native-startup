# Deletion Policy & Honest Limits — Ledger Desk (`venture/product/docs/deletion.md`)

## Retention Periods (Logged in `venture/docs/decision-log.md`)

- **Conversations, drafts, receipts (R2), phone links, API keys, connector credentials:** Deleted **immediately** upon verified owner deletion request (within 30 days max).
- **Append-only `case_records` & `dsor_audit`:** Personal content (names, free-text notes) is **erased in place** and an **erasure record** is appended (`kind: "decision"`, `"Personal content erased at owner request"`), preserving structural audit IDs without rewriting history.
- **Tax/accounting records required by local law:** Retained only if required by applicable accounting regulation, clearly listed in the deletion lineage report.

## Where the Guarantee Stops (Honest Limits)

1. **WhatsApp / Meta servers:** Copies of messages already delivered through WhatsApp remain subject to Meta's own retention policy; Ledger Desk deletes its local `member_phone_links` and conversation state.
2. **Database backups & AI Gateway logs:** Rolling 7-day point-in-time recovery snapshots and Gateway metadata logs age out automatically within 7 days.
