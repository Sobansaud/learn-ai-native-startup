git commit -m "step-04: founder and expert agent skills"---
name: interview-debrief
description: Turns raw, anonymized customer discovery interview notes into a structured debrief (Confirmed, Challenged, Surprised) with short quotes, the question that drew each quote, and next-time questions. Use ONLY when debriefing interview notes or call transcripts. Do NOT use for competitor teardowns, sales emails, or bookkeeping categorization.
---

# Interview Debrief

Convert anonymized customer discovery interview notes into an honest, evidence-based debrief.

## Privacy Gate (Mandatory)

- **Refuse and redact** any real person's name, email, phone number, street address, or identifiable customer company name.
- Label interviewees only by role, segment, size band, and date (e.g., `Shop owner · 2 outlets · Bakery · 2026-12-28`).
- If the input contains personal details, stop and ask the user to redact them before writing to any file.

## Output Format

1. **Interviewee Profile:** role, segment, size band, date (no PII).
2. **Confirmed** (evidence supporting our problem hypothesis):
   - Point — short quote (≤25 words) — *Question asked*
3. **Challenged** (evidence against our problem hypothesis or pricing):
   - Point — short quote (≤25 words) — *Question asked*
4. **Surprised** (unexpected workflow, workaround, or blocker):
   - Point — short quote (≤25 words) — *Question asked*
5. **Kill-Criterion Check:** did this interview trigger any assumption warning? (Yes / No / Unclear + reason).
6. **Ask Next Time:** 1–2 concrete past-tense questions to test the weakest or newest signal.

## Rules

- Report only what is in the notes. Never invent quotes or extrapolate willingness to pay.
- Treat compliments and future-tense promises ("I would buy that") as weak signal, not confirmation.
- Keep the full debrief concise (under 1 page).
