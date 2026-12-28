export interface BankLine {
  id: string;
  date: string;
  amountMinor: number;
  currency: string;
  reference?: string;
  description: string;
}

export interface LedgerTransaction {
  id: string;
  date: string;
  amountMinor: number;
  currency: string;
  reference?: string;
  description: string;
}

export type MatchResult =
  | { status: "matched"; transactionId: string; reason: string }
  | { status: "no_match"; reason: string }
  | { status: "ambiguous"; candidateIds: string[]; reason: string };

const MS_PER_DAY = 24 * 60 * 60 * 1000;
const MAX_DATE_DIFF_DAYS = 3;

function normalize(value: string | undefined): string {
  return (value ?? "").trim().toLowerCase();
}

function daysBetween(isoA: string, isoB: string): number {
  const msA = Date.parse(`${isoA}T00:00:00Z`);
  const msB = Date.parse(`${isoB}T00:00:00Z`);
  if (Number.isNaN(msA) || Number.isNaN(msB)) {
    return Number.POSITIVE_INFINITY;
  }
  return Math.abs(msA - msB) / MS_PER_DAY;
}

export function matchBankLine(
  bankLine: BankLine,
  transactions: LedgerTransaction[],
  baseCurrency: string,
): MatchResult {
  const base = normalize(baseCurrency);
  const lineCurrency = normalize(bankLine.currency);

  if (lineCurrency !== base) {
    return {
      status: "no_match",
      reason: `currency_mismatch: bank line is ${bankLine.currency}, base currency is ${baseCurrency}`,
    };
  }

  if (transactions.length === 0) {
    return { status: "no_match", reason: "empty_transactions" };
  }

  const candidates = transactions.filter((tx) => {
    if (normalize(tx.currency) !== base) return false;
    if (tx.amountMinor !== bankLine.amountMinor) return false;
    if (daysBetween(bankLine.date, tx.date) > MAX_DATE_DIFF_DAYS) return false;
    return true;
  });

  if (candidates.length === 0) {
    return { status: "no_match", reason: "no_candidate_within_rules" };
  }

  if (candidates.length === 1) {
    const only = candidates[0]!;
    const lineRef = normalize(bankLine.reference);
    const txRef = normalize(only.reference);
    const reason =
      lineRef && txRef && lineRef === txRef ? "exact_reference" : "exact_amount_within_window";
    return { status: "matched", transactionId: only.id, reason };
  }

  // Multiple candidates — only resolve automatically if reference identifies exactly one.
  const lineRef = normalize(bankLine.reference);
  if (lineRef) {
    const refMatches = candidates.filter((tx) => normalize(tx.reference) === lineRef);
    if (refMatches.length === 1) {
      return {
        status: "matched",
        transactionId: refMatches[0]!.id,
        reason: "exact_reference",
      };
    }
  }

  return {
    status: "ambiguous",
    candidateIds: candidates.map((tx) => tx.id),
    reason: `multiple_candidates:${candidates.length}`,
  };
}
