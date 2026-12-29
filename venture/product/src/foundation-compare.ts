/**
 * Step 16: Compares durable checkpointed execution (Pi Durable pattern)
 * vs. non-durable raw SDK execution when killed mid-run AFTER a tool call.
 */
export interface FoundationRunResult {
  foundation: "pi-durable" | "openai-agents-sdk-raw";
  answer: string;
  toolCallCount: number;
  survivedKill: boolean;
}

export async function runDurableSlice(
  checkpointStore: Map<string, string>,
  runId: string,
  readTool: () => Promise<string>,
  killAfterTool: boolean,
): Promise<FoundationRunResult> {
  let calls = 0;
  let toolData = checkpointStore.get(`${runId}:tool`);
  if (!toolData) {
    calls += 1;
    toolData = await readTool();
    checkpointStore.set(`${runId}:tool`, toolData);
    if (killAfterTool) {
      throw new Error("SIMULATED_KILL_AFTER_TOOL");
    }
  }
  return {
    foundation: "pi-durable",
    answer: `Supplies spend last month: ${toolData}`,
    toolCallCount: calls,
    survivedKill: true,
  };
}

export async function runRawSdkSlice(
  readTool: () => Promise<string>,
  killAfterTool: boolean,
): Promise<FoundationRunResult> {
  let calls = 0;
  calls += 1;
  const toolData = await readTool();
  if (killAfterTool) {
    throw new Error("SIMULATED_KILL_AFTER_TOOL");
  }
  return {
    foundation: "openai-agents-sdk-raw",
    answer: `Supplies spend last month: ${toolData}`,
    toolCallCount: calls,
    survivedKill: false,
  };
}
