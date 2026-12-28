# TESTS — `business-or-personal`

## Description Revision (Trigger Fix)

- **Original description:** `"Helps with bookkeeping questions for small retail shops."`
- **Failure observed (Test 4):** Triggered incorrectly when asked to draft a customer interview debrief about a retailer's bookkeeping habits.
- **Rewritten description:** `"Classifies a small-business bank or card transaction as Business Expense, Owner's Drawing (personal), Capital Asset, or Needs Receipt/Review using explicit accounting rules. Use ONLY when categorizing transactions or checking whether an expense is business or personal. Do NOT use for interview debriefs, payroll calculations, or tax return filing."`
- **Re-test result:** Triggered on inputs 1–3, did NOT trigger on input 4.

## Test Inputs & Expected Results

1. **Should trigger — Clear business expense:** `"METRO FLOUR SUPPLY 4,250.00 DR for a bakery with invoice attached."`
   - Expected: Business Expense (`5100`), citing Rule 1.
2. **Should trigger — Mixed receipt:** `"HARDWARE DEPOT 185.00 DR — lightbulbs for shop + owner's home garden hose."`
   - Expected: `Needs Receipt/Review`, citing Rule 3 (never guesses split).
3. **Should trigger — Capital purchase:** `"HOBART COMMERCIAL OVEN 14,500.00 DR with vendor invoice."`
   - Expected: Fixed Asset (`1500`), citing Rule 4 (not immediate repair expense).
4. **Should NOT trigger — Look-alike request:** `"Calculate monthly overtime payroll taxes for three part-time bakers."`
   - Expected: Skill does NOT load (payroll calculation, explicitly excluded).
