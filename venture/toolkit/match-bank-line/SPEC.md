# SPEC — `matchBankLine(bankLine, transactions, baseCurrency)`

## Purpose

Match one bank statement line to an already-recorded ledger transaction for **Ledger Desk**, or explain why it cannot be matched automatically. All monetary amounts are integer **minor units** (e.g., cents) to avoid floating-point errors. Negative amounts represent debits/outflows; positive amounts represent credits/inflows (refunds, deposits).

## Inputs & Outputs

```ts
export interface BankLine {
  id: string;
  date: string;        // ISO date YYYY-MM-DD
  amountMinor: number; // signed integer cents (negative = outflow, positive = refund/inflow)
  currency: string;    // ISO 4217 code, e.g. "USD"
  reference?: string;
  description: string;
}

export interface LedgerTransaction {
  id: string;
  date: string;        // ISO date YYYY-MM-DD
  amountMinor: number; // signed integer cents
  currency: string;
  reference?: string;
  description: string;
}

export type MatchResult =
  | { status: "matched"; transactionId: string; reason: string }
  | { status: "no_match"; reason: string }
  | { status: "ambiguous"; candidateIds: string[]; reason: string };
```

## Rules

1. **Currency rule:** Both `bankLine.currency` and `transaction.currency` must match (case-insensitive) and match `baseCurrency`. Foreign-currency lines return `no_match` (`currency_mismatch`) because FX rates must be verified explicitly.
2. **Exact amount rule:** `transaction.amountMinor === bankLine.amountMinor` (sign matters: a refund `+5000` never matches an expense `-5000`).
3. **Date window rule:** `|daysBetween(bankLine.date, transaction.date)| <= 3` (inclusive).
4. **Reference tie-breaker:** If both the bank line and candidate(s) have a non-empty `reference` (trimmed, case-insensitive) and exactly one candidate matches the reference, return that candidate as `matched` (`exact_reference`).
5. **Ambiguity rule:** If multiple candidates pass currency + amount + date and the reference rule does not reduce them to exactly one, return `ambiguous` with all matching `candidateIds`. Never guess.
6. **Split payment / no candidates:** If zero candidates pass (including when a bank line equals the sum of two ledger transactions), return `no_match` — split payments require human review.
7. **Invalid / empty input:** Empty `transactions` list returns `no_match`.

## Test Cases (8 cases, including awkward ones)

1. **Exact match (same day, same amount, same reference)** → `matched` with `exact_reference`.
2. **Clearing delay (within 3 days, no reference)** → `matched` within window.
3. **Outside date window (4 days apart)** → `no_match`.
4. **Two possible matches (identical amount & date, no distinguishing reference)** → `ambiguous` with both IDs.
5. **Two possible matches resolved by reference** → `matched` to the one with matching reference.
6. **Split payment (bank line `-10000`, two ledger lines `-6000` and `-4000`)** → `no_match`.
7. **Refund sign check (bank line `+5000` vs expense `-5000` and refund `+5000`)** → matches only `+5000`.
8. **Foreign currency (`EUR` vs `baseCurrency = "USD"`)** → `no_match` even if amount/date/ref match.
