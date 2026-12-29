import { resolveTenantContext, type MembershipRecord } from "./auth/tenant.ts";
import { WhatsAppChannel } from "./channels/whatsapp.ts";
import { DsorDoor } from "./dsor/door.ts";
import { createNativeNeonAdapter } from "./dsor/port.ts";
import { loadAdmittedKsorRules } from "./ksor/loader.ts";
import { CaseFileStore } from "./ssor/case-file.ts";
import { runRecordExpenseTool, TOOL_REGISTRY } from "./tools/registry.ts";
import { ApprovalService, ConversationSerializer } from "./worker/durable-worker.ts";
import { MonthlyCloseEngine, WorkerCoordinator } from "./workflow/monthly-close.ts";

/**
 * Step 18–20 Worker Entrypoint (Face 1: Standalone AI Worker + API + WhatsApp).
 * Face 2 (MCP connector) mounts on this exact same core in Step 21.
 */
export function createAppRuntime(config: {
  approvalSecret: string;
  webhookSecret: string;
  whatsappSecret: string;
  memberships: MembershipRecord[];
}) {
  const adapter = createNativeNeonAdapter();
  const door = new DsorDoor(adapter);
  const ksorRules = loadAdmittedKsorRules();
  const caseFiles = new CaseFileStore();
  const approvals = new ApprovalService(config.approvalSecret);
  const serializer = new ConversationSerializer();
  const coordinator = new WorkerCoordinator(50_000);
  const workflow = new MonthlyCloseEngine(coordinator, config.webhookSecret);
  const whatsapp = new WhatsAppChannel(config.whatsappSecret);

  return {
    adapter,
    door,
    ksorRules,
    caseFiles,
    approvals,
    serializer,
    coordinator,
    workflow,
    whatsapp,
    tools: TOOL_REGISTRY,
    async handleApi(
      path: string,
      session: { userId: string; activeOrganizationId: string } | null,
      body: Record<string, unknown> = {},
    ) {
      const ctx = resolveTenantContext(
        session,
        config.memberships,
        typeof body.companyId === "string" ? body.companyId : undefined,
      );

      if (path === "/api/v1/transactions") {
        return { companyId: ctx.companyId, entries: await adapter.listEntries(ctx) };
      }
      if (path === "/api/v1/expenses") {
        return runRecordExpenseTool(ctx, door, adapter, ksorRules, {
          supplier: typeof body.supplier === "string" ? body.supplier : undefined,
          date: typeof body.date === "string" ? body.date : undefined,
          amountMinor: typeof body.amountMinor === "number" ? body.amountMinor : undefined,
          currency: typeof body.currency === "string" ? body.currency : undefined,
          receiptHash: typeof body.receiptHash === "string" ? body.receiptHash : undefined,
          idempotencyKey: String(body.idempotencyKey ?? `api_${Date.now()}`),
        });
      }
      if (path === "/api/v1/close/start") {
        return workflow.startMonthlyClose(ctx, String(body.period ?? "2026-12"));
      }
      throw new Error(`NOT_FOUND: ${path}`);
    },
  };
}

/**
 * Cloudflare Worker HTTP entrypoint (`cf deploy` / `wrangler deploy`).
 */
export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/" || url.pathname === "/health") {
      return Response.json({
        ok: true,
        service: "ledger-desk-staging",
        faces: ["standalone-worker", "whatsapp-channel", "mcp-step-21"],
        tools: TOOL_REGISTRY.map((t) => t.name),
      });
    }
    return Response.json({ error: "Authentication required for /api/v1 routes" }, { status: 401 });
  },
};
