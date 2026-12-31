import { classifyTextLocally, type PrivacyLabel } from "../../privacy-filter/src/server.ts";

/**
 * Step 31: Synthetic Privacy Evaluation Runner (100+ synthetic retail/bookkeeping texts).
 * Generates 105 synthetic labelled texts covering:
 * - Owner WhatsApp messages with Urdu/Pakistani/global names, phone numbers, account numbers
 * - Receipt snippets & bank lines
 * - Business names that look like people's names (false-positive traps)
 * - Clean texts with no personal data
 */
export interface LabeledText {
  id: string;
  category: "owner_msg" | "receipt" | "bank_line" | "business_trap" | "clean";
  text: string;
  expected: Array<{ label: PrivacyLabel; text: string }>;
}

export function buildSyntheticPrivacyDataset(): LabeledText[] {
  const dataset: LabeledText[] = [];
  const names = [
    "Ayesha Khan", "Bilal Raza", "Sara Ahmed", "Usman Tariq", "Nadia Malik",
    "Zainab Ali", "Hamza Sheikh", "Fatima Noor", "Omar Farooq", "Hina Siddiqui",
  ];
  const phones = [
    "0300-5550142", "0321-5550198", "+92-301-5550177", "555-0142-991", "0333-5550121",
  ];
  const accounts = [
    "0123-4567-8901", "9876-5432-1098", "PK36SCBL0000001123456702", "ACCT-449012",
  ];
  const emails = [
    "ayesha@example.com", "bilal.raza@example.org", "sara@shop-demo.example",
  ];

  // 40 owner WhatsApp messages with person + phone/account
  for (let i = 0; i < 40; i++) {
    const name = names[i % names.length]!;
    const phone = phones[i % phones.length]!;
    const acct = accounts[i % accounts.length]!;
    const text = `Paid ${name} 45,000 for October, her account ${acct}, call on ${phone} if needed.`;
    dataset.push({
      id: `priv-msg-${i + 1}`,
      category: "owner_msg",
      text,
      expected: [
        { label: "private_person", text: name },
        { label: "account_number", text: acct },
        { label: "private_phone", text: phone },
      ],
    });
  }

  // 25 receipt & email texts
  for (let i = 0; i < 25; i++) {
    const name = names[(i + 3) % names.length]!;
    const email = emails[i % emails.length]!;
    const text = `Receipt approved by ${name}, send copy to ${email} for store #${i + 1}.`;
    dataset.push({
      id: `priv-rcpt-${i + 1}`,
      category: "receipt",
      text,
      expected: [
        { label: "private_person", text: name },
        { label: "private_email", text: email },
      ],
    });
  }

  // 20 bank transfer lines
  for (let i = 0; i < 20; i++) {
    const acct = accounts[i % accounts.length]!;
    const text = `BANK TRANSFER OUT TO ${acct} REF MONTHLY EXPENSE`;
    dataset.push({
      id: `priv-bank-${i + 1}`,
      category: "bank_line",
      text,
      expected: [{ label: "account_number", text: acct }],
    });
  }

  // 10 business names that look like people's names (must NOT be masked)
  const bizNames = [
    "Ali & Sons Bakery", "Khan Hardware Supply", "Tariq Electric Co", "Noor Traders", "Malik Studio",
    "Ahmed Mart", "Raza Pharmacy", "Farooq Cafe", "Sheikh Motors", "Siddiqui Enterprises",
  ];
  for (let i = 0; i < 10; i++) {
    dataset.push({
      id: `priv-biz-${i + 1}`,
      category: "business_trap",
      text: `Paid ${bizNames[i]} USD 125.00 for store supplies.`,
      expected: [],
    });
  }

  // 10 clean texts with no personal data
  for (let i = 0; i < 10; i++) {
    dataset.push({
      id: `priv-clean-${i + 1}`,
      category: "clean",
      text: `Monthly close status for period 2026-${String((i % 12) + 1).padStart(2, "0")} is open.`,
      expected: [],
    });
  }

  return dataset; // 105 synthetic labelled texts
}

export function runPrivacyEval(operatingPoint: "precise" | "broad") {
  const dataset = buildSyntheticPrivacyDataset();
  let tp = 0;
  let fp = 0;
  let fn = 0;
  const perLabel: Record<string, { tp: number; fp: number; fn: number }> = {};

  const bump = (label: string, key: "tp" | "fp" | "fn") => {
    perLabel[label] ??= { tp: 0, fp: 0, fn: 0 };
    perLabel[label]![key]++;
  };

  for (const row of dataset) {
    const res = classifyTextLocally({ text: row.text, operatingPoint });
    const foundSet = new Set(res.spans.map((s) => `${s.label}:${s.text}`));
    const expSet = new Set(row.expected.map((e) => `${e.label}:${e.text}`));

    for (const e of row.expected) {
      if (foundSet.has(`${e.label}:${e.text}`)) {
        tp++;
        bump(e.label, "tp");
      } else {
        fn++;
        bump(e.label, "fn");
      }
    }
    for (const s of res.spans) {
      if (!expSet.has(`${s.label}:${s.text}`)) {
        fp++;
        bump(s.label, "fp");
      }
    }
  }

  const precision = tp + fp === 0 ? 1 : tp / (tp + fp);
  const recall = tp + fn === 0 ? 1 : tp / (tp + fn);
  return { total: dataset.length, operatingPoint, tp, fp, fn, precision, recall, perLabel };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log("PRECISE:", runPrivacyEval("precise"));
  console.log("BROAD:", runPrivacyEval("broad"));
}
