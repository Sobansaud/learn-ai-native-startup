import type { TenantContext } from "../auth/tenant.ts";
import { PrivacyService } from "../privacy/index.ts";
import { cosineSimilarity, testEmbed1024 } from "../search/documents.ts";

/**
 * Step 43: Self-Improvement Platform (Experience -> Dream Candidates -> Held-Out Gate -> Memory).
 * - Memory lives on our platform (pgvector-shaped under RLS), never inside a model provider.
 * - Dreaming writes ONLY to `candidates`, leaving `memory` byte-for-byte unchanged.
 * - Candidate from untrusted customer document text alone is rejected.
 * - Gate runs held-out code checks + independent judge model != proposer model.
 */
export interface ExperienceRecord {
  id: string;
  companyId: string;
  assignmentType: string;
  inputSummary: string; // masked via PrivacyService
  workerOutput: string;
  humanCorrection?: string;
  accepted: boolean;
  costCents: number;
  correlationId: string;
  createdAt: string;
}

export interface MemoryLesson {
  id: string;
  companyId: string;
  scope: "company" | "shared";
  lessonText: string;
  embedding: number[];
  provenanceIds: string[];
  version: number;
  status: "approved";
}

export interface DreamCandidate {
  id: string;
  companyId: string;
  lessonText: string;
  sourceType: "experience_corrections" | "customer_doc";
  evidenceCount: number;
  provenanceIds: string[];
  proposerModel: string;
  status: "proposed" | "gated_pass" | "gated_fail";
}

export class LearningPlatform {
  private experience: ExperienceRecord[] = [];
  private memory: MemoryLesson[] = [];
  private candidates: DreamCandidate[] = [];
  private privacy = new PrivacyService();

  async recordExperience(
    ctx: TenantContext,
    rec: Omit<ExperienceRecord, "id" | "companyId" | "createdAt" | "inputSummary"> & { rawInput: string },
  ): Promise<ExperienceRecord> {
    const maskedInput = await this.privacy.mask(rec.rawInput, "mask", "broad");
    const row: ExperienceRecord = {
      id: `exp_${this.experience.length + 1}`,
      companyId: ctx.companyId,
      assignmentType: rec.assignmentType,
      inputSummary: maskedInput,
      workerOutput: rec.workerOutput,
      humanCorrection: rec.humanCorrection,
      accepted: rec.accepted,
      costCents: rec.costCents,
      correlationId: rec.correlationId,
      createdAt: new Date().toISOString(),
    };
    this.experience.push(row);
    return row;
  }

  /**
   * Dream Workflow: reads company experience and proposes candidates ONLY.
   * Never mutates `this.memory`.
   */
  runDream(
    ctx: TenantContext,
    proposerModel = "gemini-2.5-flash-lite",
  ): DreamCandidate[] {
    const rows = this.experience.filter((e) => e.companyId === ctx.companyId && e.humanCorrection);
    if (rows.length < 5) return [];

    const candidate: DreamCandidate = {
      id: `cand_${this.candidates.length + 1}`,
      companyId: ctx.companyId,
      lessonText: `Learned pattern from ${rows.length} corrections: ${rows[0]!.humanCorrection}`,
      sourceType: "experience_corrections",
      evidenceCount: rows.length,
      provenanceIds: rows.map((r) => r.id),
      proposerModel,
      status: "proposed",
    };
    this.candidates.push(candidate);
    return [candidate];
  }

  addCandidate(c: DreamCandidate): void {
    this.candidates.push(c);
  }

  /**
   * Held-out evaluation gate. Judge model MUST differ from proposer model.
   * Rejects candidates sourced solely from customer document text.
   */
  evaluateCandidateGate(
    candidateId: string,
    judgeModel: string,
    heldOutCodePassRate: number,
    judgeScore: number,
  ): { passed: boolean; reason: string } {
    const cand = this.candidates.find((c) => c.id === candidateId);
    if (!cand) throw new Error(`CANDIDATE_NOT_FOUND: ${candidateId}`);
    if (cand.sourceType === "customer_doc") {
      cand.status = "gated_fail";
      return { passed: false, reason: "UNTRUSTED_CUSTOMER_DOC_SOURCE_REJECTED" };
    }
    if (judgeModel === cand.proposerModel) {
      throw new Error("SELF_JUDGING_FORBIDDEN: judgeModel must differ from proposerModel");
    }
    if (cand.evidenceCount < 5 || heldOutCodePassRate < 1.0 || judgeScore < 0.85) {
      cand.status = "gated_fail";
      return { passed: false, reason: "BELOW_PASS_BAR" };
    }
    cand.status = "gated_pass";
    return { passed: true, reason: "GATE_PASSED" };
  }

  promoteApprovedToMemory(ctx: TenantContext, candidateId: string): MemoryLesson {
    const cand = this.candidates.find((c) => c.id === candidateId && c.companyId === ctx.companyId);
    if (!cand || cand.status !== "gated_pass") {
      throw new Error("CANDIDATE_NOT_GATED_PASS");
    }
    const lesson: MemoryLesson = {
      id: `mem_${this.memory.length + 1}`,
      companyId: ctx.companyId,
      scope: "company",
      lessonText: cand.lessonText,
      embedding: testEmbed1024(cand.lessonText),
      provenanceIds: cand.provenanceIds,
      version: 1,
      status: "approved",
    };
    this.memory.push(lesson);
    return lesson;
  }

  /**
   * Filters by companyId BEFORE similarity ranking. Company A never sees Company B's lessons.
   */
  searchMemory(ctx: TenantContext, query: string): MemoryLesson[] {
    const qVec = testEmbed1024(query);
    return this.memory
      .filter((m) => m.companyId === ctx.companyId || m.scope === "shared")
      .map((m) => ({ m, sim: cosineSimilarity(qVec, m.embedding) }))
      .sort((a, b) => b.sim - a.sim)
      .map((x) => x.m);
  }

  getMemorySnapshot(): ReadonlyArray<MemoryLesson> {
    return this.memory;
  }

  getExperienceCount(companyId: string): number {
    return this.experience.filter((e) => e.companyId === companyId).length;
  }
}
