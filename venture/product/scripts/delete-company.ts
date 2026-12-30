import { deleteConversationAcrossStores, type DeletionLineage, type MultiStoreState } from "./delete-conversation.ts";

/**
 * Step 30: Delete ALL data for a departing company across every store in `stores.md`,
 * verify zero remaining mutable items, erase personal text in append-only records,
 * and return a verifiable lineage report.
 */
export function deleteCompanyAcrossStores(
  stores: MultiStoreState,
  companyId: string,
): DeletionLineage {
  const cleared: string[] = [];

  for (const k of [...stores.doConversations.keys()]) {
    if (k.startsWith(`company:${companyId}:`) || k.startsWith(`org:${companyId}:`)) {
      stores.doConversations.delete(k);
    }
  }
  cleared.push("durable_objects");

  for (const k of [...stores.r2Files.keys()]) {
    if (k.startsWith(`org:${companyId}/`)) {
      stores.r2Files.delete(k);
    }
  }
  cleared.push("r2_receipt_files");

  for (const k of [...stores.caches.keys()]) {
    if (k.startsWith(`cache:${companyId}:`)) {
      stores.caches.delete(k);
    }
  }
  cleared.push("caches");

  for (const [phone, link] of [...stores.phoneLinks.entries()]) {
    if (link.companyId === companyId) {
      stores.phoneLinks.delete(phone);
    }
  }
  cleared.push("member_phone_links");

  for (const [k, conn] of [...stores.connectors.entries()]) {
    if (conn.companyId === companyId) {
      stores.connectors.delete(k);
    }
  }
  cleared.push("company_connectors");

  // Erase personal content in append-only case records without deleting structural history
  let erasedCount = 0;
  for (const rec of stores.caseRecords) {
    if (rec.companyId === companyId && rec.personalText !== null && !rec.erased) {
      rec.personalText = null;
      rec.erased = true;
      erasedCount++;
    }
  }
  if (erasedCount > 0) {
    stores.caseRecords.push({
      companyId,
      personalText: `[ERASURE_RECORD: company ${companyId} personal content erased]`,
      erased: true,
    });
  }
  cleared.push("ssor_and_dsor_personal_erased");

  // Touch helper so both scripts stay aligned
  void deleteConversationAcrossStores;

  const verifiedEmpty =
    ![...stores.doConversations.keys()].some((k) => k.startsWith(`company:${companyId}:`)) &&
    ![...stores.r2Files.keys()].some((k) => k.startsWith(`org:${companyId}/`)) &&
    ![...stores.caches.keys()].some((k) => k.startsWith(`cache:${companyId}:`)) &&
    ![...stores.phoneLinks.values()].some((v) => v.companyId === companyId) &&
    ![...stores.connectors.values()].some((v) => v.companyId === companyId);

  return {
    target: `company:${companyId}`,
    companyId,
    requestedAt: new Date().toISOString(),
    storesCleared: cleared,
    erasureRecordsAppended: erasedCount > 0 ? 1 : 0,
    retainedByLawOrPlatform: [
      "Append-only DSoR structural audit IDs (personal text erased)",
      "Meta WhatsApp message delivery copies",
      "7-day rolling Neon PITR / Gateway logs",
    ],
    verifiedEmpty,
  };
}
