import type { TenantContext } from "../auth/tenant.ts";

/**
 * Step 44: Immutable Releases, 10% Canary Rollout, Auto/Manual Rollback, Typed Tools & Learning Budget.
 */
export interface ReleaseManifest {
  version: number;
  companyId: string;
  instructions: string;
  memoryIds: string[];
  approvedBy: string;
  canaryPassedPiiCheck: boolean;
  frozen: true;
  createdAt: string;
}

export interface LearningBudget {
  companyId: string;
  monthlyCapCents: number;
  spentCents: number;
  consecutiveEmptyDreams: number;
}

export class ReleaseManager {
  private releases: ReleaseManifest[] = [];
  private activeVersion = new Map<string, number>();
  private canaryVersion = new Map<string, { version: number; sharePercent: number }>();
  private budgets = new Map<string, LearningBudget>();

  createRelease(
    ctx: TenantContext,
    input: {
      instructions: string;
      memoryIds: string[];
      canaryPassedPiiCheck: boolean;
    },
  ): ReleaseManifest {
    if (!input.canaryPassedPiiCheck) {
      throw new Error("PROMOTION_BLOCKED: failed Step 31 PII canary suite");
    }
    const prev = this.releases.filter((r) => r.companyId === ctx.companyId);
    const version = prev.length + 1;
    const manifest: ReleaseManifest = Object.freeze({
      version,
      companyId: ctx.companyId,
      instructions: input.instructions,
      memoryIds: [...input.memoryIds],
      approvedBy: ctx.userId,
      canaryPassedPiiCheck: input.canaryPassedPiiCheck,
      frozen: true,
      createdAt: new Date().toISOString(),
    });
    this.releases.push(manifest);
    if (!this.activeVersion.has(ctx.companyId)) {
      this.activeVersion.set(ctx.companyId, version);
    }
    return manifest;
  }

  startCanary(ctx: TenantContext, version: number, sharePercent = 10): void {
    this.canaryVersion.set(ctx.companyId, { version, sharePercent });
  }

  routeAssignment(ctx: TenantContext, assignmentIndex: number): number {
    const canary = this.canaryVersion.get(ctx.companyId);
    const active = this.activeVersion.get(ctx.companyId) ?? 1;
    if (!canary) return active;
    // Deterministic ~10% routing (1 in 10)
    return assignmentIndex % 10 === 0 ? canary.version : active;
  }

  evaluateCanaryAndAutoRollback(
    ctx: TenantContext,
    canaryAccuracy: number,
    baselineAccuracy: number,
  ): { rolledBack: boolean; activeVersion: number } {
    const canary = this.canaryVersion.get(ctx.companyId);
    if (!canary) return { rolledBack: false, activeVersion: this.activeVersion.get(ctx.companyId) ?? 1 };
    if (canaryAccuracy < baselineAccuracy) {
      this.canaryVersion.delete(ctx.companyId);
      return { rolledBack: true, activeVersion: this.activeVersion.get(ctx.companyId) ?? 1 };
    }
    this.activeVersion.set(ctx.companyId, canary.version);
    this.canaryVersion.delete(ctx.companyId);
    return { rolledBack: false, activeVersion: canary.version };
  }

  manualRollback(ctx: TenantContext, targetVersion: number): number {
    const exists = this.releases.some((r) => r.companyId === ctx.companyId && r.version === targetVersion);
    if (!exists) throw new Error(`RELEASE_NOT_FOUND: v${targetVersion}`);
    this.canaryVersion.delete(ctx.companyId);
    this.activeVersion.set(ctx.companyId, targetVersion);
    return targetVersion;
  }

  setBudget(companyId: string, monthlyCapCents: number): void {
    this.budgets.set(companyId, { companyId, monthlyCapCents, spentCents: 0, consecutiveEmptyDreams: 0 });
  }

  canDream(companyId: string, estimatedCostCents: number): boolean {
    const b = this.budgets.get(companyId);
    if (!b) return true;
    if (b.spentCents + estimatedCostCents > b.monthlyCapCents) return false;
    if (b.consecutiveEmptyDreams >= 3) return false;
    return true;
  }

  recordDreamSpend(companyId: string, costCents: number, producedCandidate: boolean): void {
    const b = this.budgets.get(companyId);
    if (!b) return;
    b.spentCents += costCents;
    b.consecutiveEmptyDreams = producedCandidate ? 0 : b.consecutiveEmptyDreams + 1;
  }
}

/**
 * Step 44 Typed Tool (Zero AI Model Calls): Deterministic Bank Statement Line Parser.
 * Replaces repeated LLM calls for fixed CSV/bank-line formats.
 */
export interface ParsedBankLine {
  date: string;
  description: string;
  amountMinor: number;
  currency: string;
}

export function parseStandardBankStatementLine(rawLine: string): ParsedBankLine {
  const parts = rawLine.split("|").map((s) => s.trim());
  if (parts.length !== 4) {
    throw new Error(`INVALID_BANK_LINE: expected "YYYY-MM-DD | desc | amount | CURRENCY"`);
  }
  const [date, description, amountStr, currency] = parts as [string, string, string, string];
  const parsed = Number(amountStr);
  if (!Number.isFinite(parsed)) {
    throw new Error(`INVALID_AMOUNT: ${amountStr}`);
  }
  return {
    date,
    description,
    amountMinor: Math.round(parsed * 100),
    currency: currency.toUpperCase(),
  };
}
