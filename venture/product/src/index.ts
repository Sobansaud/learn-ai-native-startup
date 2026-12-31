import { resolveTenantContext, type MembershipRecord } from "./auth/tenant.ts";
import { WhatsAppChannel } from "./channels/whatsapp.ts";
import { DsorDoor } from "./dsor/door.ts";
import { createFakeLedgerAdapter, createNativeNeonAdapter } from "./dsor/port.ts";
import { loadAdmittedKsorRules } from "./ksor/loader.ts";
import { createStatelessMcpHandler } from "./mcp/server.ts";
import { CaseFileStore } from "./ssor/case-file.ts";
import { runRecordExpenseTool, TOOL_REGISTRY } from "./tools/registry.ts";
import { ApprovalService, ConversationSerializer } from "./worker/durable-worker.ts";
import { MonthlyCloseEngine, WorkerCoordinator } from "./workflow/monthly-close.ts";

/**
 * Step 18–23 Worker Entrypoint (Face 1: Standalone AI Worker + API + WhatsApp, Face 2: /mcp).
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

// Synthetic staging demo state (made-up Corner Loaf Bakery data only — no real customer data)
const DEMO_MEMBERSHIPS: MembershipRecord[] = [
  { userId: "demo_owner", companyId: "demo_bakery", role: "owner", active: true },
];
const demoPort = createFakeLedgerAdapter();
const demoDoor = new DsorDoor(demoPort);
let demoSeeded = false;

async function ensureDemoSeeded() {
  if (demoSeeded) return;
  demoSeeded = true;
  const ctx = { userId: "demo_owner", companyId: "demo_bakery", role: "owner" as const, verifiedAt: "2026-12-30T00:00:00Z" };
  await demoPort.postEntry(ctx, {
    date: "2026-12-05",
    supplier: "Metro Flour Supply",
    amountMinor: -42500,
    currency: "USD",
    accountCode: "5100",
    idempotencyKey: "demo_1",
  });
  await demoPort.postEntry(ctx, {
    date: "2026-12-12",
    supplier: "City Electric Co",
    amountMinor: -6805,
    currency: "USD",
    accountCode: "6200",
    idempotencyKey: "demo_2",
  });
}

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, Mcp-Session-Id",
};

const MCP_TOOLS_SCHEMA = [
  {
    name: "list_transactions",
    description: "List ledger entries for the current synthetic demo shop (Corner Loaf Bakery).",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true, destructiveHint: false },
  },
  {
    name: "ask_books",
    description: "Answer financial questions (spend_by_category, cash_position, period_profit) using exact code-computed totals.",
    inputSchema: {
      type: "object",
      properties: {
        queryType: { type: "string", enum: ["spend_by_category", "spend_by_supplier", "cash_position", "period_profit"] },
        period: { type: "string", description: "YYYY-MM period, e.g. 2026-12" },
      },
      required: ["period"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false },
  },
  {
    name: "record_expense",
    description: "Record an expense through the governed DSoR door.",
    inputSchema: {
      type: "object",
      properties: {
        supplier: { type: "string" },
        date: { type: "string" },
        amountMinor: { type: "number" },
        currency: { type: "string" },
      },
      required: ["supplier", "date", "amountMinor", "currency"],
    },
    annotations: { readOnlyHint: false, destructiveHint: false },
  },
  {
    name: "approve_close",
    description: "Irreversibly approve and lock a monthly close (requires confirmation).",
    inputSchema: {
      type: "object",
      properties: { period: { type: "string" } },
      required: ["period"],
    },
    annotations: { readOnlyHint: false, destructiveHint: true },
  },
  {
    name: "search_documents",
    description: "Search company expense policies & KSoR rules by meaning; cites document & line or abstains.",
    inputSchema: {
      type: "object",
      properties: { query: { type: "string" } },
      required: ["query"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false },
  },
  {
    name: "show_dashboard",
    description: "Render a Generative UI dashboard from approved parts (status_board, comparison, trend, action_list, kpi_card) and fixed query enums.",
    inputSchema: {
      type: "object",
      properties: {
        blocks: {
          type: "array",
          items: {
            type: "object",
            properties: {
              part: { type: "string", enum: ["status_board", "comparison", "trend", "action_list", "kpi_card"] },
              query: { type: "string", enum: ["close_progress", "spend_by_supplier", "monthly_trend", "open_questions", "period_total"] },
              title: { type: "string" },
            },
            required: ["part", "query"],
          },
        },
      },
    },
    annotations: { readOnlyHint: true, destructiveHint: false },
  },
];

/**
 * Cloudflare Worker HTTP entrypoint (`cf deploy` / `wrangler deploy`).
 */
export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    if (url.pathname === "/" || url.pathname === "/health") {
      return Response.json(
        {
          ok: true,
          service: "ledger-desk-staging",
          mcpEndpoint: `${url.origin}/mcp`,
          faces: ["standalone-worker", "whatsapp-channel", "mcp-connector"],
          tools: TOOL_REGISTRY.map((t) => t.name),
        },
        { headers: CORS_HEADERS },
      );
    }

    // Streamable HTTP / JSON-RPC 2.0 MCP endpoint (synthetic staging demo mode with auth=none for testing)
    if (url.pathname === "/mcp") {
      if (request.method === "GET") {
        return Response.json(
          { ok: true, protocol: "mcp", transport: "streamable-http", note: "Send POST JSON-RPC 2.0 requests here." },
          { headers: CORS_HEADERS },
        );
      }

      if (request.method !== "POST") {
        return Response.json({ error: "Method not allowed" }, { status: 405, headers: CORS_HEADERS });
      }

      await ensureDemoSeeded();
      const mcp = createStatelessMcpHandler({
        memberships: DEMO_MEMBERSHIPS,
        port: demoPort,
        door: demoDoor,
        ksorRules: [],
      });

      const body = (await request.json()) as { id?: unknown; method?: string; params?: Record<string, unknown> };
      const id = body.id ?? null;

      if (body.method === "initialize") {
        return Response.json(
          {
            jsonrpc: "2.0",
            id,
            result: {
              protocolVersion: "2025-03-26",
              capabilities: { tools: {}, resources: {}, prompts: {} },
              serverInfo: { name: "ledger-desk-staging", version: "1.0.0" },
            },
          },
          { headers: CORS_HEADERS },
        );
      }

      if (body.method === "notifications/initialized") {
        return new Response(null, { status: 202, headers: CORS_HEADERS });
      }

      if (body.method === "tools/list") {
        return Response.json(
          { jsonrpc: "2.0", id, result: { tools: MCP_TOOLS_SCHEMA } },
          { headers: CORS_HEADERS },
        );
      }

      if (body.method === "resources/list") {
        return Response.json(
          {
            jsonrpc: "2.0",
            id,
            result: {
              resources: [{ uri: "ledger://accounts/chart", name: "Chart of Accounts", mimeType: "application/json" }],
            },
          },
          { headers: CORS_HEADERS },
        );
      }

      if (body.method === "prompts/list") {
        return Response.json(
          {
            jsonrpc: "2.0",
            id,
            result: {
              prompts: [{ name: "prepare_monthly_close", description: "Prepare this month's close for review." }],
            },
          },
          { headers: CORS_HEADERS },
        );
      }

      if (body.method === "tools/call") {
        const params = body.params ?? {};
        const name = String(params.name ?? "");
        const args = (params.arguments ?? {}) as Record<string, unknown>;
        try {
          const result = await mcp.callTool(
            { userId: "demo_owner", activeOrganizationId: "demo_bakery" },
            name,
            args,
          );
          return Response.json({ jsonrpc: "2.0", id, result }, { headers: CORS_HEADERS });
        } catch (err) {
          return Response.json(
            {
              jsonrpc: "2.0",
              id,
              error: { code: -32000, message: err instanceof Error ? err.message : "Tool error" },
            },
            { headers: CORS_HEADERS },
          );
        }
      }

      return Response.json(
        { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${body.method}` } },
        { headers: CORS_HEADERS },
      );
    }

    return Response.json(
      { error: "Authentication required for /api/v1 routes" },
      { status: 401, headers: CORS_HEADERS },
    );
  },
};
