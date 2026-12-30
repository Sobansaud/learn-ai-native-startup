import { createHash, createHmac, randomBytes } from "node:crypto";
import { assertRoleAllows, type Role, type TenantContext, type ToolAction } from "../auth/tenant.ts";
import { TOOL_REGISTRY } from "../tools/registry.ts";

/**
 * Step 29: Worker Platform (Control Plane, Model Router, Governance, Context Planner, Public API & OpenAPI).
 */
export type DataClass = "public" | "customer-financial" | "personal";

export interface WorkerDefinition {
  id: string;
  version: string;
  status: "active" | "suspended" | "retired";
  allowedTools: ToolAction[];
  allowedDataClasses: DataClass[];
  modelActivity: string;
}

export interface ModelRegistryEntry {
  id: string;
  provider: "google-ai-studio" | "anthropic" | "workers-ai";
  inputPerMillionUsd: number;
  outputPerMillionUsd: number;
  allowedDataClasses: DataClass[];
  viaAiGateway: boolean;
}

export class ControlPlane {
  private readonly workers = new Map<string, WorkerDefinition>();
  private readonly assignments: Array<{ companyId: string; workerId: string; correlationId: string }> = [];

  registerWorker(def: WorkerDefinition): void {
    this.workers.set(def.id, def);
  }

  setLifecycle(workerId: string, status: WorkerDefinition["status"]): void {
    const w = this.workers.get(workerId);
    if (!w) throw new Error("WORKER_NOT_FOUND");
    if (w.status === "retired" && status === "active") {
      throw new Error("RETIRED_WORKER_CANNOT_RESUME");
    }
    w.status = status;
  }

  routeAssignment(ctx: TenantContext, workerId: string, correlationId: string) {
    const w = this.workers.get(workerId);
    if (!w) throw new Error("WORKER_NOT_FOUND");
    if (w.status !== "active") {
      throw new Error(`WORKER_${w.status.toUpperCase()}: cannot accept assignment.`);
    }
    this.assignments.push({ companyId: ctx.companyId, workerId, correlationId });
    return { worker: w, correlationId, companyId: ctx.companyId };
  }

  enforceWorkerToolContract(workerId: string, action: ToolAction, dataClass: DataClass): void {
    const w = this.workers.get(workerId);
    if (!w || w.status !== "active") throw new Error("WORKER_NOT_ACTIVE");
    if (!w.allowedTools.includes(action)) {
      throw new Error(`ROLE_CONTRACT_VIOLATION: worker "${workerId}" cannot call "${action}".`);
    }
    if (!w.allowedDataClasses.includes(dataClass)) {
      throw new Error(`DATA_CLASS_VIOLATION: worker "${workerId}" cannot access "${dataClass}".`);
    }
  }
}

export class ModelRouter {
  private readonly models: ModelRegistryEntry[];
  private readonly routingLog: Array<{
    companyId: string;
    activity: string;
    dataClass: DataClass;
    selectedModel: string;
    fallbackUsed: boolean;
  }> = [];

  constructor(models: ModelRegistryEntry[]) {
    this.models = models;
  }

  /**
   * Picks cheapest compliant model for `(activity, dataClass)`.
   * Fallback NEVER selects a model forbidden for `dataClass`.
   */
  route(
    ctx: TenantContext,
    activity: string,
    dataClass: DataClass,
    unavailableModelIds: Set<string> = new Set(),
  ): ModelRegistryEntry {
    const eligible = this.models
      .filter((m) => m.viaAiGateway && m.allowedDataClasses.includes(dataClass))
      .sort((a, b) => a.inputPerMillionUsd - b.inputPerMillionUsd);

    const available = eligible.filter((m) => !unavailableModelIds.has(m.id));
    const chosen = available[0];
    if (!chosen) {
      throw new Error(`NO_COMPLIANT_MODEL_AVAILABLE for dataClass=${dataClass}`);
    }

    this.routingLog.push({
      companyId: ctx.companyId,
      activity,
      dataClass,
      selectedModel: chosen.id,
      fallbackUsed: eligible[0]?.id !== chosen.id,
    });
    return chosen;
  }

  getRoutingReport(ctx: TenantContext) {
    return this.routingLog.filter((r) => r.companyId === ctx.companyId);
  }
}

export interface ApiKeyRecord {
  id: string;
  companyId: string;
  name: string;
  keyHash: string;
  role: Role;
  revoked: boolean;
}

export class PublicApiManager {
  private readonly keysByHash = new Map<string, ApiKeyRecord>();
  private readonly rateHits = new Map<string, number>();

  private hashKey(rawKey: string): string {
    return createHash("sha256").update(rawKey).digest("hex");
  }

  issueKey(ctx: TenantContext, name: string, role: Role): { rawKey: string; record: ApiKeyRecord } {
    assertRoleAllows(ctx, "invite_member"); // owner-only
    const rawKey = `ld_${randomBytes(16).toString("hex")}`;
    const keyHash = this.hashKey(rawKey);
    const record: ApiKeyRecord = {
      id: `key_${this.keysByHash.size + 1}`,
      companyId: ctx.companyId,
      name,
      keyHash,
      role,
      revoked: false,
    };
    this.keysByHash.set(keyHash, record);
    return { rawKey, record };
  }

  revokeKey(ctx: TenantContext, keyId: string): void {
    assertRoleAllows(ctx, "invite_member");
    for (const rec of this.keysByHash.values()) {
      if (rec.id === keyId) {
        if (rec.companyId !== ctx.companyId) throw new Error("CROSS_TENANT_KEY_REVOKE_REFUSED");
        rec.revoked = true;
        return;
      }
    }
    throw new Error("KEY_NOT_FOUND");
  }

  authenticate(rawKey: string, requiredAction: ToolAction, rateLimitPerWindow = 100): TenantContext {
    const rec = this.keysByHash.get(this.hashKey(rawKey));
    if (!rec || rec.revoked) {
      throw new Error("API_KEY_INVALID_OR_REVOKED");
    }
    const hits = (this.rateHits.get(rec.id) ?? 0) + 1;
    if (hits > rateLimitPerWindow) {
      throw new Error("RATE_LIMIT_EXCEEDED");
    }
    this.rateHits.set(rec.id, hits);

    const ctx: TenantContext = {
      userId: `apikey:${rec.id}`,
      companyId: rec.companyId,
      role: rec.role,
      verifiedAt: new Date().toISOString(),
    };
    assertRoleAllows(ctx, requiredAction);
    return ctx;
  }

  generateOpenApiSpec() {
    const paths: Record<string, unknown> = {};
    for (const tool of TOOL_REGISTRY) {
      paths[`/api/v1/tools/${tool.name}`] = {
        post: {
          operationId: tool.name,
          summary: tool.description,
          "x-readOnly": tool.readOnly,
          "x-destructive": tool.destructive,
          "x-allowedRoles": tool.allowedRoles,
          responses: { "200": { description: "OK" }, "403": { description: "Forbidden" } },
        },
      };
    }
    return {
      openapi: "3.1.0",
      info: { title: "Ledger Desk Public API", version: "1.0.0" },
      paths,
    };
  }

  signWebhook(secret: string, eventId: string, companyId: string, payload: Record<string, unknown>) {
    const body = JSON.stringify({ eventId, companyId, ...payload });
    const sig = createHmac("sha256", secret).update(body).digest("hex");
    return { body, signature: sig };
  }
}
