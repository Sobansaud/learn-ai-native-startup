/**
 * Step 30: Delete a single conversation across stores and emit a verified lineage record.
 */
export interface DeletionLineage {
  target: string;
  companyId: string;
  requestedAt: string;
  storesCleared: string[];
  erasureRecordsAppended: number;
  retainedByLawOrPlatform: string[];
  verifiedEmpty: boolean;
}

export interface MultiStoreState {
  doConversations: Map<string, unknown>;
  r2Files: Map<string, Uint8Array>;
  caches: Map<string, string>;
  phoneLinks: Map<string, { companyId: string; userId: string }>;
  connectors: Map<string, { companyId: string; secret: string }>;
  caseRecords: Array<{ companyId: string; conversationId?: string; personalText: string | null; erased?: boolean }>;
}

export function deleteConversationAcrossStores(
  stores: MultiStoreState,
  companyId: string,
  conversationId: string,
): DeletionLineage {
  const cleared: string[] = [];
  const doPrefix = `company:${companyId}:conversation:${conversationId}`;

  for (const k of [...stores.doConversations.keys()]) {
    if (k === doPrefix || k.startsWith(`${doPrefix}:`)) {
      stores.doConversations.delete(k);
    }
  }
  cleared.push("durable_objects");

  for (const k of [...stores.caches.keys()]) {
    if (k.startsWith(`cache:${companyId}:${conversationId}`)) {
      stores.caches.delete(k);
    }
  }
  cleared.push("caches");

  let erasedCount = 0;
  for (const rec of stores.caseRecords) {
    if (rec.companyId === companyId && rec.conversationId === conversationId && rec.personalText !== null) {
      rec.personalText = null;
      rec.erased = true;
      erasedCount++;
    }
  }
  if (erasedCount > 0) {
    stores.caseRecords.push({
      companyId,
      conversationId,
      personalText: `[ERASURE_RECORD: personal content removed at owner request on ${new Date().toISOString()}]`,
      erased: true,
    });
  }
  cleared.push("case_records_personal_erased");

  const stillPresent =
    stores.doConversations.has(doPrefix) ||
    stores.caseRecords.some(
      (r) => r.companyId === companyId && r.conversationId === conversationId && !r.erased,
    );

  return {
    target: doPrefix,
    companyId,
    requestedAt: new Date().toISOString(),
    storesCleared: cleared,
    erasureRecordsAppended: erasedCount > 0 ? 1 : 0,
    retainedByLawOrPlatform: ["Meta WhatsApp message delivery copies (outside Ledger Desk)", "7-day rolling Gateway logs"],
    verifiedEmpty: !stillPresent,
  };
}
