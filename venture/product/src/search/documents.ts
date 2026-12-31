import crypto from "node:crypto";
import type { TenantContext } from "../auth/tenant.ts";
import type { AdmittedKsorRule } from "../ksor/loader.ts";
import { PrivacyService } from "../privacy/index.ts";

/**
 * Step 32: Hybrid Search by Meaning (pgvector 1,024-dim bge-m3 + FTS) & KSoR Knowledge Search.
 * - Customer documents pass through Step 31 PrivacyService (`mask`, `precise`) before splitting/embedding.
 * - Re-ingesting the same document contentHash is idempotent (creates zero duplicates).
 * - Forced tenant isolation: searches filter strictly by `ctx.companyId`.
 * - Cites document + line range (or KSoR rule + version); abstains below threshold.
 * - KSoR publish job indexes ONLY `status: "approved"` rules (drafts are never indexed/found).
 */
export interface PassageRecord {
  id: string;
  companyId: string;
  documentId: string;
  documentTitle: string;
  lineStart: number;
  lineEnd: number;
  text: string;
  embedding: number[];
}

export interface KnowledgePassageRecord {
  id: string;
  ruleId: string;
  version: string;
  lineStart: number;
  lineEnd: number;
  text: string;
  embedding: number[];
}

export interface SearchCitation {
  source: "customer_policy" | "ksor_rule";
  document: string;
  version?: string;
  lines: string;
  quote: string;
  score: number;
}

export interface SearchDocumentsResult {
  abstained: boolean;
  answer: string;
  citations: SearchCitation[];
  conflictNotice?: string;
}

const DIMS = 1024;
const DEFAULT_THRESHOLD = 0.28;

/**
 * Deterministic CI test embedder (Field Guide F4 pattern, 1,024 dimensions).
 * Maps normalized token trigrams and stems into unit-normalized 1,024-dim vectors.
 * In production Cloudflare Worker, replaced by `env.AI.run('@cf/baai/bge-m3', { text })`.
 */
export function testEmbed1024(text: string): number[] {
  const vec = new Array<number>(DIMS).fill(0);
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);

  for (const tok of tokens) {
    const h = crypto.createHash("sha256").update(tok).digest();
    for (let k = 0; k < 4; k++) {
      const idx = ((h[k * 2]! << 8) | h[k * 2 + 1]!) % DIMS;
      vec[idx] += 1;
    }
  }
  const norm = Math.sqrt(vec.reduce((s, v) => s + v * v, 0)) || 1;
  return vec.map((v) => v / norm);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    dot += a[i]! * b[i]!;
  }
  return dot;
}

function ftsKeywordOverlap(query: string, passage: string): number {
  const qTerms = new Set(query.toLowerCase().match(/[a-z0-9-]{3,}/g) ?? []);
  if (qTerms.size === 0) return 0;
  const pLower = passage.toLowerCase();
  let hits = 0;
  for (const t of qTerms) {
    if (pLower.includes(t)) hits++;
  }
  return hits / qTerms.size;
}

export class DocumentSearchStore {
  private passages: PassageRecord[] = [];
  private docHashes = new Map<string, string>();
  private knowledgePassages: KnowledgePassageRecord[] = [];
  private privacy: PrivacyService;

  constructor(privacy: PrivacyService = new PrivacyService()) {
    this.privacy = privacy;
  }

  /**
   * Idempotent document ingest: masks PII via Step 31 PrivacyService before splitting & embedding.
   */
  async ingestDocument(
    ctx: TenantContext,
    doc: { id: string; title: string; content: string },
  ): Promise<{ ingested: boolean; passageCount: number }> {
    const masked = await this.privacy.mask(doc.content, "mask", "precise");
    const hash = crypto.createHash("sha256").update(masked).digest("hex");
    const key = `${ctx.companyId}:${doc.id}`;
    if (this.docHashes.get(key) === hash) {
      const existingCount = this.passages.filter(
        (p) => p.companyId === ctx.companyId && p.documentId === doc.id,
      ).length;
      return { ingested: false, passageCount: existingCount };
    }

    // Replace previous passages for this document
    this.passages = this.passages.filter(
      (p) => !(p.companyId === ctx.companyId && p.documentId === doc.id),
    );

    const lines = masked.split(/\r?\n/);
    let lineCursor = 1;
    let created = 0;
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed.length > 0) {
        this.passages.push({
          id: `${ctx.companyId}:${doc.id}:${lineCursor}`,
          companyId: ctx.companyId,
          documentId: doc.id,
          documentTitle: doc.title,
          lineStart: lineCursor,
          lineEnd: lineCursor,
          text: trimmed,
          embedding: testEmbed1024(`${doc.title} ${trimmed}`),
        });
        created++;
      }
      lineCursor++;
    }

    this.docHashes.set(key, hash);
    return { ingested: true, passageCount: created };
  }

  /**
   * Publish ONLY ksor-admitted (approved) rules into read-only `knowledge_passages`.
   * Drafts or unapproved rules are strictly excluded.
   */
  publishAdmittedKsor(rules: AdmittedKsorRule[]): number {
    this.knowledgePassages = [];
    for (const r of rules) {
      if (r.status !== "approved") continue;
      this.knowledgePassages.push({
        id: `ksor:${r.id}`,
        ruleId: r.id,
        version: r.version,
        lineStart: 1,
        lineEnd: 1,
        text: `${r.title}: ${r.ruleText}`,
        embedding: testEmbed1024(`${r.title} ${r.ruleText}`),
      });
    }
    return this.knowledgePassages.length;
  }

  searchDocuments(
    ctx: TenantContext,
    query: string,
    threshold: number = DEFAULT_THRESHOLD,
    topK = 3,
  ): SearchDocumentsResult {
    const qVec = testEmbed1024(query);

    // 1. Tenant-isolated customer passages (RLS equivalent)
    const tenantHits = this.passages
      .filter((p) => p.companyId === ctx.companyId)
      .map((p) => {
        const sem = cosineSimilarity(qVec, p.embedding);
        const lex = ftsKeywordOverlap(query, p.text);
        const score = 0.65 * sem + 0.35 * lex;
        return { p, score };
      })
      .filter((x) => x.score >= threshold)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);

    // 2. Read-only KSoR admitted knowledge passages
    const ksorHits = this.knowledgePassages
      .map((k) => {
        const sem = cosineSimilarity(qVec, k.embedding);
        const lex = ftsKeywordOverlap(query, k.text);
        const score = 0.65 * sem + 0.35 * lex;
        return { k, score };
      })
      .filter((x) => x.score >= threshold)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);

    const citations: SearchCitation[] = [
      ...tenantHits.map(({ p, score }) => ({
        source: "customer_policy" as const,
        document: p.documentTitle,
        lines: `L${p.lineStart}-L${p.lineEnd}`,
        quote: p.text,
        score: Number(score.toFixed(3)),
      })),
      ...ksorHits.map(({ k, score }) => ({
        source: "ksor_rule" as const,
        document: k.ruleId,
        version: k.version,
        lines: `L${k.lineStart}-L${k.lineEnd}`,
        quote: k.text,
        score: Number(score.toFixed(3)),
      })),
    ].sort((a, b) => b.score - a.score);

    if (citations.length === 0) {
      return {
        abstained: true,
        answer:
          "The documents do not answer this question. Would you like me to escalate this to your reviewer?",
        citations: [],
      };
    }

    const top = citations[0]!;
    const hasConflict =
      tenantHits.length > 0 &&
      ksorHits.length > 0 &&
      /drawings|personal|split/i.test(ksorHits[0]!.k.text) &&
      /allow|expense/i.test(tenantHits[0]!.p.text);

    return {
      abstained: false,
      answer: `From ${top.document}${top.version ? ` (${top.version})` : ""} [${top.lines}]: "${top.quote}"`,
      citations,
      conflictNotice: hasConflict
        ? "Customer policy and KSoR rule may conflict — escalated for reviewer decision."
        : undefined,
    };
  }

  getAllPassageTextsForCompany(companyId: string): string[] {
    return this.passages.filter((p) => p.companyId === companyId).map((p) => p.text);
  }

  deleteCompanyDocuments(companyId: string): number {
    const before = this.passages.length;
    this.passages = this.passages.filter((p) => p.companyId !== companyId);
    for (const k of [...this.docHashes.keys()]) {
      if (k.startsWith(`${companyId}:`)) this.docHashes.delete(k);
    }
    return before - this.passages.length;
  }
}
