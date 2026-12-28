import { describe, expect, it } from "vitest";
import { matchBankLine, type BankLine, type LedgerTransaction } from "./match.ts";

describe("matchBankLine (SPEC.md — 8 cases)", () => {
  const baseCurrency = "USD";

  it("1. exact match on same day, amount, currency, and reference", () => {
    const line: BankLine = {
      id: "b1",
      date: "2026-12-10",
      amountMinor: -42500,
      currency: "USD",
      reference: "INV-101",
      description: "METRO FLOUR SUPPLY",
    };
    const txns: LedgerTransaction[] = [
      {
        id: "t1",
        date: "2026-12-10",
        amountMinor: -42500,
        currency: "USD",
        reference: "INV-101",
        description: "Metro Flour invoice",
      },
    ];
    const res = matchBankLine(line, txns, baseCurrency);
    expect(res.status).toBe("matched");
    if (res.status === "matched") {
      expect(res.transactionId).toBe("t1");
    }
  });

  it("2. matches within 3-day clearing window without reference", () => {
    const line: BankLine = {
      id: "b2",
      date: "2026-12-13",
      amountMinor: -12000,
      currency: "USD",
      description: "CITY ELECTRIC",
    };
    const txns: LedgerTransaction[] = [
      {
        id: "t2",
        date: "2026-12-10",
        amountMinor: -12000,
        currency: "USD",
        description: "Electric bill",
      },
    ];
    const res = matchBankLine(line, txns, baseCurrency);
    expect(res).toMatchObject({ status: "matched", transactionId: "t2" });
  });

  it("3. returns no_match when date difference is 4 days", () => {
    const line: BankLine = {
      id: "b3",
      date: "2026-12-14",
      amountMinor: -12000,
      currency: "USD",
      description: "CITY ELECTRIC",
    };
    const txns: LedgerTransaction[] = [
      {
        id: "t3",
        date: "2026-12-10",
        amountMinor: -12000,
        currency: "USD",
        description: "Electric bill",
      },
    ];
    expect(matchBankLine(line, txns, baseCurrency).status).toBe("no_match");
  });

  it("4. returns ambiguous when two transactions match identically", () => {
    const line: BankLine = {
      id: "b4",
      date: "2026-12-10",
      amountMinor: -5000,
      currency: "USD",
      description: "COFFEE RUN",
    };
    const txns: LedgerTransaction[] = [
      { id: "t4a", date: "2026-12-10", amountMinor: -5000, currency: "USD", description: "Entry A" },
      { id: "t4b", date: "2026-12-11", amountMinor: -5000, currency: "USD", description: "Entry B" },
    ];
    const res = matchBankLine(line, txns, baseCurrency);
    expect(res.status).toBe("ambiguous");
    if (res.status === "ambiguous") {
      expect(res.candidateIds).toEqual(["t4a", "t4b"]);
    }
  });

  it("5. breaks ambiguity using case-insensitive reference", () => {
    const line: BankLine = {
      id: "b5",
      date: "2026-12-10",
      amountMinor: -5000,
      currency: "USD",
      reference: " inv-202 ",
      description: "SUPPLIER PAYMENT",
    };
    const txns: LedgerTransaction[] = [
      { id: "t5a", date: "2026-12-10", amountMinor: -5000, currency: "USD", reference: "INV-201", description: "A" },
      { id: "t5b", date: "2026-12-10", amountMinor: -5000, currency: "USD", reference: "INV-202", description: "B" },
    ];
    expect(matchBankLine(line, txns, baseCurrency)).toMatchObject({
      status: "matched",
      transactionId: "t5b",
    });
  });

  it("6. returns no_match for a split payment (never guesses sums)", () => {
    const line: BankLine = {
      id: "b6",
      date: "2026-12-10",
      amountMinor: -10000,
      currency: "USD",
      description: "COMBINED PAYMENT",
    };
    const txns: LedgerTransaction[] = [
      { id: "t6a", date: "2026-12-10", amountMinor: -6000, currency: "USD", description: "Part 1" },
      { id: "t6b", date: "2026-12-10", amountMinor: -4000, currency: "USD", description: "Part 2" },
    ];
    expect(matchBankLine(line, txns, baseCurrency).status).toBe("no_match");
  });

  it("7. respects sign for refunds (+5000 matches +5000, never -5000)", () => {
    const line: BankLine = {
      id: "b7",
      date: "2026-12-12",
      amountMinor: 5000,
      currency: "USD",
      description: "SUPPLIER REFUND",
    };
    const txns: LedgerTransaction[] = [
      { id: "t7a", date: "2026-12-12", amountMinor: -5000, currency: "USD", description: "Original purchase" },
      { id: "t7b", date: "2026-12-11", amountMinor: 5000, currency: "USD", description: "Expected refund" },
    ];
    expect(matchBankLine(line, txns, baseCurrency)).toMatchObject({
      status: "matched",
      transactionId: "t7b",
    });
  });

  it("8. returns no_match for foreign currency even if amount, date, and reference match", () => {
    const line: BankLine = {
      id: "b8",
      date: "2026-12-10",
      amountMinor: -8000,
      currency: "EUR",
      reference: "FX-9",
      description: "EURO SUPPLIER",
    };
    const txns: LedgerTransaction[] = [
      {
        id: "t8",
        date: "2026-12-10",
        amountMinor: -8000,
        currency: "EUR",
        reference: "FX-9",
        description: "Euro invoice",
      },
    ];
    const res = matchBankLine(line, txns, baseCurrency);
    expect(res.status).toBe("no_match");
    expect(res.reason).toContain("currency");
  });
});
