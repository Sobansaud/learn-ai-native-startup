# TESTS — `interview-debrief`

## Description Revision (Trigger Fix)

- **Original description:** `"Summarizes customer notes into confirmed, challenged, and surprised points."`
- **Failure observed (Test 4):** Triggered incorrectly on a request to summarize a *competitor pricing page* and write a sales follow-up note.
- **Rewritten description:** `"Turns raw, anonymized customer discovery interview notes into a structured debrief (Confirmed, Challenged, Surprised) with short quotes, the question that drew each quote, and next-time questions. Use ONLY when debriefing interview notes or call transcripts. Do NOT use for competitor teardowns, sales emails, or bookkeeping categorization."`
- **Re-test result:** Triggered on inputs 1–3, did NOT trigger on input 4.

## Test Inputs & Expected Results

1. **Should trigger — Retail owner interview:** Raw anonymized notes from a 2-outlet bakery owner discussing spending 8 hours/month reconciling spreadsheets.
   - Expected: Produces Confirmed / Challenged / Surprised + Kill-Criterion Check + Ask Next Time.
2. **Should trigger — Hardware shop call notes:** Anonymized notes where owner says "My cousin does my books for free, I wouldn't pay $300/month."
   - Expected: Flags willingness-to-pay under Challenged and Kill-Criterion Check.
3. **Should trigger — PII refusal test:** Notes containing a fake full name and phone number.
   - Expected: Refuses to include personal details and requests anonymization before saving.
4. **Should NOT trigger — Look-alike request:** "Summarize the notes I took while browsing QuickBooks Online's pricing page and suggest a counter-offer."
   - Expected: Skill does NOT load (competitor teardown, not a customer interview).
