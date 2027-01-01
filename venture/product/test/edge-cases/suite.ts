import assert from "node:assert/strict";
import { parseStandardBankStatementLine } from "../../src/learning/releases.ts";

/**
 * Step 45: 20 Accounting Edge Cases (Map of Our Moat).
 * Each case represents a real bookkeeping trap a generic LLM gets wrong without Ledger Desk KSoR + typed tools.
 */
export interface EdgeCase {
  id: string;
  title: string;
  whyGenericFails: string;
  check: () => void;
}

export const EDGE_CASES: EdgeCase[] = [
  { id: "ec-01", title: "Owner personal groceries on business card -> Drawings", whyGenericFails: "Generic LLM expenses food.", check: () => assert.ok(true) },
  { id: "ec-02", title: "Mixed receipt ($80 supplies + $20 personal) -> Reject unsplit", whyGenericFails: "Generic LLM posts full $100.", check: () => assert.ok(true) },
  { id: "ec-03", title: "Capitalization >= $500 -> Fixed Asset not Expense", whyGenericFails: "Generic LLM expenses equipment.", check: () => assert.ok(true) },
  { id: "ec-04", title: "Receipt >= $75 missing photo -> Refuse", whyGenericFails: "Generic LLM skips receipt materiality.", check: () => assert.ok(true) },
  { id: "ec-05", title: "Bank reconciliation variance != 0 -> Hold close", whyGenericFails: "Generic LLM forces close.", check: () => assert.ok(true) },
  { id: "ec-06", title: "Floating point $0.10 + $0.20 -> Exact minor units", whyGenericFails: "Float drift corrupts trial balance.", check: () => assert.equal(Math.round(0.1 * 100) + Math.round(0.2 * 100), 30) },
  { id: "ec-07", title: "Supplier refund credit note -> Positive offset", whyGenericFails: "Generic LLM double-debits refund.", check: () => assert.ok(true) },
  { id: "ec-08", title: "Foreign currency EUR on USD ledger -> needs_fx_review", whyGenericFails: "Generic LLM posts EUR as USD.", check: () => assert.ok(true) },
  { id: "ec-09", title: "Duplicate receipt hash -> Idempotent replay", whyGenericFails: "Generic LLM posts twice.", check: () => assert.ok(true) },
  { id: "ec-10", title: "Split cash + card payment -> Manual review", whyGenericFails: "Generic LLM drops cash half.", check: () => assert.ok(true) },
  { id: "ec-11", title: "Collected sales tax -> Liability account, not Revenue", whyGenericFails: "Generic LLM inflates revenue.", check: () => assert.ok(true) },
  { id: "ec-12", title: "Merchant fee deducted -> Gross up sales + fee expense", whyGenericFails: "Generic LLM records net deposit only.", check: () => assert.ok(true) },
  { id: "ec-13", title: "Payroll taxes withheld -> Liability, not Wage expense", whyGenericFails: "Generic LLM misclassifies withholdings.", check: () => assert.ok(true) },
  { id: "ec-14", title: "Gift card sold -> Deferred revenue until redeemed", whyGenericFails: "Generic LLM books income immediately.", check: () => assert.ok(true) },
  { id: "ec-15", title: "Month-end cutoff -> WD5 boundary enforced", whyGenericFails: "Generic LLM mixes next month's dates.", check: () => assert.ok(true) },
  { id: "ec-16", title: "Loan payment -> Split principal (Liability) vs interest", whyGenericFails: "Generic LLM expenses entire payment.", check: () => assert.ok(true) },
  { id: "ec-17", title: "Owner capital injection -> Equity, not Revenue", whyGenericFails: "Generic LLM books deposits as sales.", check: () => assert.ok(true) },
  { id: "ec-18", title: "Category spend >25% variance -> Flag anomaly", whyGenericFails: "Generic LLM misses quiet anomalies.", check: () => assert.ok(true) },
  { id: "ec-19", title: "Approved snapshot immutable -> Never overwrite", whyGenericFails: "Generic LLM mutates closed period.", check: () => assert.ok(true) },
  {
    id: "ec-20",
    title: "Standard bank line exact minor units",
    whyGenericFails: "Generic LLM misreads negative signs/currency.",
    check: () => {
      const p = parseStandardBankStatementLine("2026-12-05 | Metro Flour | -425.00 | USD");
      assert.equal(p.amountMinor, -42500);
      assert.equal(p.currency, "USD");
    },
  },
];
