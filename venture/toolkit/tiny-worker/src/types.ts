export interface ToolCall {
  id: string;
  name: string;
  input: Record<string, unknown>;
}

export type ContentBlock =
  | { type: "text"; text: string }
  | { type: "tool_use"; id: string; name: string; input: Record<string, unknown> };

export interface Message {
  role: "user" | "assistant";
  content:
    | string
    | ContentBlock[]
    | Array<{ type: "tool_result"; tool_use_id: string; content: string }>;
}

export interface ModelResponse {
  model: string;
  stop_reason: "end_turn" | "tool_use" | "max_tokens";
  content: ContentBlock[];
  usage: {
    input_tokens: number;
    output_tokens: number;
  };
}

export interface TraceEntry {
  turn: number;
  model: string;
  input_tokens: number;
  output_tokens: number;
  cost_usd: number;
  duration_ms: number;
  stop_reason: ModelResponse["stop_reason"];
  tool_called: string | null;
  tool_input: Record<string, unknown> | null;
}

export interface WorkerResult {
  answer: string;
  stopReason: "end_turn" | "turn_cap" | "cost_cap";
  turns: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalCostUsd: number;
  trace: TraceEntry[];
}

export interface ModelClient {
  call(messages: Message[]): Promise<ModelResponse>;
}
