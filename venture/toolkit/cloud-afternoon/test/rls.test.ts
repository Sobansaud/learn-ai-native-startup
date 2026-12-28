import { describe, expect, it } from "vitest";
import { fetchTenantNotes, type NoteRow, type SqlRunner } from "../src/index.ts";

/**
 * In-memory simulator of Postgres `notes` table with FORCED RLS policy:
 *   USING (company_id = current_setting('app.company_id', true))
 *
 * Flip `forceRls = false` to observe all 3 isolation tests FAIL before passing.
 */
function createMockRlsDb(seed: NoteRow[], forceRls: boolean) {
  return {
    async transaction<T>(fn: (tx: SqlRunner) => Promise<T>): Promise<T> {
      let currentCompany = "";
      const tx: SqlRunner = {
        async query(sql: string, params: unknown[] = []) {
          if (sql.includes("set_config('app.company_id'")) {
            currentCompany = String(params[0] ?? "");
            return { rows: [] };
          }
          let rows = [...seed];
          if (forceRls) {
            rows = rows.filter((r) => r.company_id === currentCompany && currentCompany !== "");
          }
          if (sql.includes("WHERE company_id = $1")) {
            const target = String(params[0] ?? "");
            rows = rows.filter((r) => r.company_id === target);
          }
          return { rows };
        },
      };
      return fn(tx);
    },
  };
}

const SEED: NoteRow[] = [
  { id: 1, company_id: "company-a", body: "Corner Loaf Bakery: close December books" },
  { id: 2, company_id: "company-a", body: "Corner Loaf Bakery: verify flour invoice #101" },
  { id: 3, company_id: "company-b", body: "Oak Street Hardware: review tool inventory" },
];

describe("notes table RLS tenant isolation (Step 05)", () => {
  it("1. query as company-a returns ONLY company-a's rows", async () => {
    const db = createMockRlsDb(SEED, true);
    const rows = await fetchTenantNotes(db, "company-a");
    expect(rows).toHaveLength(2);
    expect(rows.every((r) => r.company_id === "company-a")).toBe(true);
  });

  it("2. query as company-a explicitly filtering for company-b returns NOTHING", async () => {
    const db = createMockRlsDb(SEED, true);
    const rows = await fetchTenantNotes(db, "company-a", "company-b");
    expect(rows).toHaveLength(0);
  });

  it("3. query with NO company set returns NOTHING (never everything)", async () => {
    const db = createMockRlsDb(SEED, true);
    const rows = await fetchTenantNotes(db, null);
    expect(rows).toHaveLength(0);
  });

  it("4. proves tests FAIL when FORCE ROW LEVEL SECURITY is disabled", async () => {
    const unforcedDb = createMockRlsDb(SEED, false);
    const leakedToA = await fetchTenantNotes(unforcedDb, "company-a", "company-b");
    const leakedToEmpty = await fetchTenantNotes(unforcedDb, null);
    // Without forced RLS, both isolation guarantees break!
    expect(leakedToA.length).toBeGreaterThan(0);
    expect(leakedToEmpty.length).toBeGreaterThan(0);
  });
});
