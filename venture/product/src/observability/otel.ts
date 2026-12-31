/**
 * Step 35: OpenTelemetry-compatible Correlation Tracer & Safe Structured Logger.
 * Ties Worker, Durable Object, Workflow, MCP server, and AI Gateway together via `correlationId`.
 * Rule: NEVER log customer text, receipt bodies, supplier names, or secrets.
 */
export interface OtelSpan {
  traceId: string;
  spanId: string;
  correlationId: string;
  service: "worker" | "durable_object" | "workflow" | "mcp" | "ai_gateway";
  operation: string;
  companyId: string;
  durationMs: number;
  status: "OK" | "ERROR";
  timestamp: string;
}

export class CorrelationTracer {
  private spans: OtelSpan[] = [];

  recordSpan(
    correlationId: string,
    service: OtelSpan["service"],
    operation: string,
    companyId: string,
    durationMs: number,
    status: "OK" | "ERROR" = "OK",
  ): OtelSpan {
    const span: OtelSpan = {
      traceId: correlationId.replace(/[^a-zA-Z0-9]/g, "").padEnd(32, "0").slice(0, 32),
      spanId: `${service.slice(0, 4)}_${this.spans.length + 1}`,
      correlationId,
      service,
      operation,
      companyId,
      durationMs,
      status,
      timestamp: new Date().toISOString(),
    };
    this.spans.push(span);
    return span;
  }

  getTrace(correlationId: string): OtelSpan[] {
    return this.spans.filter((s) => s.correlationId === correlationId);
  }

  getAllSpans(): OtelSpan[] {
    return this.spans;
  }
}
