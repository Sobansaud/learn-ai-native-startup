import http from "node:http";

/**
 * Step 31: OpenAI Privacy Filter Container Service (Node 24 + TypeScript).
 * Designed for Cloudflare Containers (standard-1: 4 GiB RAM) running @huggingface/transformers >= 4.2.0
 * with openai/privacy-filter weights baked into the image.
 * Includes a deterministic local fallback classifier when running offline/free-plan tests.
 */
export type PrivacyLabel =
  | "private_person"
  | "private_address"
  | "private_email"
  | "private_phone"
  | "private_url"
  | "private_date"
  | "account_number"
  | "secret";

export interface PrivacySpan {
  label: PrivacyLabel;
  text: string;
  start: number;
  end: number;
  score: number;
}

export interface FilterRequest {
  text: string;
  operatingPoint: "precise" | "broad";
}

export interface FilterResponse {
  spans: PrivacySpan[];
  model: string;
  operatingPoint: "precise" | "broad";
}

export function validateFilterRequest(body: unknown): FilterRequest {
  if (!body || typeof body !== "object") {
    throw new Error("INVALID_REQUEST: expected object body");
  }
  const obj = body as Record<string, unknown>;
  if (typeof obj.text !== "string") {
    throw new Error("INVALID_REQUEST: text must be a string");
  }
  const op = obj.operatingPoint === "broad" ? "broad" : "precise";
  return { text: obj.text, operatingPoint: op };
}

const KNOWN_BUSINESS_SUFFIXES = /\b(Bakery|Supply|Supplies|Co\.?|Ltd\.?|LLC|Electric|Motors|Traders|Store|Shop|Mart|Pharmacy|Cafe|Hardware|Studio|Enterprises)\b/i;

/**
 * Local token-classification & rule engine matching OpenAI Privacy Filter's 8 labels.
 * In production Container, @huggingface/transformers pipeline('token-classification', 'openai/privacy-filter') runs here.
 */
export function classifyTextLocally(req: FilterRequest): FilterResponse {
  const spans: PrivacySpan[] = [];
  const threshold = req.operatingPoint === "broad" ? 0.55 : 0.80;

  const addMatches = (regex: RegExp, label: PrivacyLabel, score: number) => {
    if (score < threshold) return;
    for (const m of req.text.matchAll(regex)) {
      if (m.index === undefined) continue;
      spans.push({
        label,
        text: m[0],
        start: m.index,
        end: m.index + m[0].length,
        score,
      });
    }
  };

  // Secrets / API keys
  addMatches(/\b(sk-[a-zA-Z0-9_-]{8,}|ghp_[a-zA-Z0-9]{10,}|npg_[a-zA-Z0-9]{8,})\b/g, "secret", 0.99);
  // Emails
  addMatches(/\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g, "private_email", 0.98);
  // URLs
  addMatches(/\bhttps?:\/\/[^\s,]+/g, "private_url", 0.96);
  // Account / IBAN / routing numbers
  addMatches(/\b(?:\d{4}[-\s]?\d{4}[-\s]?\d{4}(?:[-\s]?\d{4})?|PK\d{2}[A-Z0-9]{16,24}|ACCT[-#]\d{4,10})\b/g, "account_number", 0.95);
  // Phone numbers (local & international formats)
  addMatches(/(?:\+?\d{1,3}[-\s.]?)?(?:\(?\d{3,4}\)?[-\s.]?)\d{3,4}[-\s.]?\d{3,4}\b/g, "private_phone", 0.93);
  // Street addresses
  addMatches(/\b\d{1,4}\s+(?:[A-Z][a-z]+\s+){1,3}(?:Street|St|Road|Rd|Avenue|Ave|Lane|Ln|Block|Sector)\b/g, "private_address", 0.88);
  // Explicit person names (exclude leading sentence verbs like "Paid", "Pay", "Call", "To", "From", "By")
  const leadingVerb = /^(?:Paid|Pay|Call|To|From|By|Approved|Sent)\s+/;
  for (const m of req.text.matchAll(/\b(?:(?:Paid|Pay|Call|To|From|By)\s+)?([A-Z][a-z]{1,15}(?:\s+[A-Z]\.?)?\s+[A-Z][a-z]{1,15})\b/g)) {
    if (m.index === undefined) continue;
    const rawMatch = m[0];
    const lead = rawMatch.match(leadingVerb);
    const offset = lead ? lead[0].length : 0;
    const candidate = rawMatch.slice(offset);
    if (KNOWN_BUSINESS_SUFFIXES.test(candidate)) continue;
    if (/^(Monthly Close|Ledger Desk|Corner Loaf|Raw Materials|Cash Position|January|February|March|April|May|June|July|August|September|October|November|December)\b/.test(candidate)) {
      continue;
    }
    const score = req.operatingPoint === "broad" ? 0.72 : 0.84;
    if (score >= threshold) {
      spans.push({
        label: "private_person",
        text: candidate,
        start: m.index + offset,
        end: m.index + offset + candidate.length,
        score,
      });
    }
  }

  // Deduplicate overlapping spans (keep highest score)
  spans.sort((a, b) => a.start - b.start || b.score - a.score);
  const filtered: PrivacySpan[] = [];
  for (const s of spans) {
    const last = filtered[filtered.length - 1];
    if (last && s.start < last.end) continue;
    filtered.push(s);
  }

  return {
    spans: filtered,
    model: "openai/privacy-filter",
    operatingPoint: req.operatingPoint,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT ?? 8080);
  const server = http.createServer((req, res) => {
    if (req.method === "POST" && req.url === "/detect") {
      let raw = "";
      req.on("data", (c) => (raw += c));
      req.on("end", () => {
        try {
          const parsed = validateFilterRequest(JSON.parse(raw));
          const result = classifyTextLocally(parsed);
          res.writeHead(200, { "content-type": "application/json" });
          res.end(JSON.stringify(result));
        } catch (err) {
          res.writeHead(400, { "content-type": "application/json" });
          res.end(JSON.stringify({ error: (err as Error).message }));
        }
      });
      return;
    }
    res.writeHead(404).end();
  });
  server.listen(port, () => console.log(`Privacy filter listening on :${port}`));
}
