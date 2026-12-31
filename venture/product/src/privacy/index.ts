import {
  classifyTextLocally,
  type FilterRequest,
  type PrivacyLabel,
  type PrivacySpan,
} from "../../privacy-filter/src/server.ts";
import type { TenantContext } from "../auth/tenant.ts";

export type FlowAction = "pass" | "mask" | "mask_and_restore" | "route" | "refuse";

export interface PlaceholderMapping {
  companyId: string;
  placeholder: string;
  realValue: string;
  label: PrivacyLabel;
  createdAt: string;
  expiresAt: string;
}

export interface PrivacyFilterBackend {
  isAvailable(): boolean;
  detect(req: FilterRequest): Promise<PrivacySpan[]>;
}

export function createLocalFilterBackend(available = true): PrivacyFilterBackend {
  return {
    isAvailable: () => available,
    async detect(req: FilterRequest): Promise<PrivacySpan[]> {
      if (!available) {
        throw new Error("PRIVACY_FILTER_UNAVAILABLE");
      }
      return classifyTextLocally(req).spans;
    },
  };
}

/**
 * Step 31: Single Privacy Module (`src/privacy/index.ts`).
 * All personal data masking, mask-and-restore, and fail-closed enforcement runs here.
 * Placeholder mappings are tenant-scoped (`companyId`) with explicit 72h TTL.
 */
export class PrivacyService {
  private placeholders: PlaceholderMapping[] = [];
  private backend: PrivacyFilterBackend;

  constructor(backend: PrivacyFilterBackend = createLocalFilterBackend(true)) {
    this.backend = backend;
  }

  setBackend(backend: PrivacyFilterBackend): void {
    this.backend = backend;
  }

  async detect(text: string, operatingPoint: "precise" | "broad" = "broad"): Promise<PrivacySpan[]> {
    if (!this.backend.isAvailable()) {
      throw new Error("PRIVACY_FILTER_UNAVAILABLE: failing closed");
    }
    return this.backend.detect({ text, operatingPoint });
  }

  async mask(
    text: string,
    action: FlowAction,
    operatingPoint: "precise" | "broad" = "broad",
  ): Promise<string> {
    if (action === "pass") return text;
    if (action === "refuse") {
      throw new Error("FLOW_REFUSED_PERSONAL_DATA");
    }

    // Fail closed if filter is down
    const spans = await this.detect(text, operatingPoint);
    if (spans.length === 0) return text;

    let out = "";
    let cursor = 0;
    for (const span of spans) {
      out += text.slice(cursor, span.start);
      out += `[${span.label.toUpperCase()}]`;
      cursor = span.end;
    }
    out += text.slice(cursor);
    return out;
  }

  async maskAndRestorePrepare(
    ctx: TenantContext,
    text: string,
    operatingPoint: "precise" | "broad" = "broad",
    ttlHours = 72,
  ): Promise<{ maskedText: string; tokens: string[] }> {
    const spans = await this.detect(text, operatingPoint);
    let out = "";
    let cursor = 0;
    const tokens: string[] = [];
    const now = Date.now();
    const expiresAt = new Date(now + ttlHours * 3600_000).toISOString();

    for (let i = 0; i < spans.length; i++) {
      const span = spans[i]!;
      const placeholder = `[${span.label.toUpperCase()}_${i + 1}]`;
      this.placeholders.push({
        companyId: ctx.companyId,
        placeholder,
        realValue: span.text,
        label: span.label,
        createdAt: new Date(now).toISOString(),
        expiresAt,
      });
      tokens.push(placeholder);
      out += text.slice(cursor, span.start) + placeholder;
      cursor = span.end;
    }
    out += text.slice(cursor);
    return { maskedText: out, tokens };
  }

  restore(ctx: TenantContext, text: string): string {
    let out = text;
    for (const row of this.placeholders) {
      if (row.companyId !== ctx.companyId) continue;
      out = out.replaceAll(row.placeholder, row.realValue);
    }
    return out;
  }

  listPlaceholders(ctx: TenantContext): PlaceholderMapping[] {
    return this.placeholders.filter((p) => p.companyId === ctx.companyId);
  }

  deleteCompanyPlaceholders(companyId: string): number {
    const before = this.placeholders.length;
    this.placeholders = this.placeholders.filter((p) => p.companyId !== companyId);
    return before - this.placeholders.length;
  }

  purgeExpired(nowIso: string = new Date().toISOString()): number {
    const before = this.placeholders.length;
    this.placeholders = this.placeholders.filter((p) => p.expiresAt > nowIso);
    return before - this.placeholders.length;
  }
}
