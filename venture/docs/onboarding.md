# Pilot Onboarding Guide — Ledger Desk (`venture/docs/onboarding.md`)

1. **Invitation & Sign-In:** Owner receives Better Auth organization invite, creates account, and invites their accountant as `reviewer` (and optional staff as `viewer`).
2. **Data Permission:** Owner signs redacted `data-permission.md` confirmation and `pilot-terms.md`.
3. **Import Existing Records (Native First):** Owner exports chart of accounts & last month's bank CSV/OFX; validated and imported strictly through the DSoR `LedgerPort` (malformed rows refused cleanly, never raw DB edits).
4. **Channel Setup:** Owner optionally links WhatsApp phone via one-time in-app code AND/OR connects `https://<worker>/mcp` in Claude / ChatGPT.
5. **First Job:** Run first weekly categorization + close check; log any confusion in structured production feedback table (never PII in Git).
