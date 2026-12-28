/**
 * Step 05 Toolkit Worker — `ledger-desk-toolkit`
 * Routes:
 *   GET /hello             -> health check
 *   GET /count/<company>   -> increments Durable Object named `company:<company>`
 *   GET /rows              -> reads `notes` inside a single transaction with `app.company_id`
 *                             NOTE: reads `x-company-id` header ONLY in this toolkit exercise.
 *                             From Step 20 onward, company_id ALWAYS comes from verified auth.
 */

export interface NoteRow {
  id: number;
  company_id: string;
  body: string;
}

export interface SqlRunner {
  query(sql: string, params?: unknown[]): Promise<{ rows: NoteRow[] }>;
}

/**
 * Queries `notes` scoped to `companyId` inside one transaction using `set_config(..., true)`
 * (transaction-local, so it never leaks to the next pooled request).
 */
export async function fetchTenantNotes(
  db: { transaction: <T>(fn: (tx: SqlRunner) => Promise<T>) => Promise<T> },
  companyId: string | null,
  requestedCompanyFilter?: string,
): Promise<NoteRow[]> {
  return db.transaction(async (tx) => {
    await tx.query("SELECT set_config('app.company_id', $1, true)", [companyId ?? ""]);
    if (requestedCompanyFilter) {
      const res = await tx.query("SELECT id, company_id, body FROM notes WHERE company_id = $1", [
        requestedCompanyFilter,
      ]);
      return res.rows;
    }
    const res = await tx.query("SELECT id, company_id, body FROM notes");
    return res.rows;
  });
}

/**
 * Simple Durable Object counter class (name `company:<id>` determines whose state it holds).
 */
export class CompanyCounter {
  private count = 0;

  async increment(): Promise<number> {
    this.count += 1;
    return this.count;
  }

  async fetch(): Promise<Response> {
    const value = await this.increment();
    return Response.json({ count: value });
  }
}

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/hello") {
      return Response.json({ ok: true, service: "ledger-desk-toolkit" });
    }
    if (url.pathname.startsWith("/count/")) {
      const company = decodeURIComponent(url.pathname.slice("/count/".length)).trim();
      if (!company) {
        return Response.json({ error: "Missing company name" }, { status: 400 });
      }
      return Response.json({
        objectName: `company:${company}`,
        note: "Bind env.COMPANY_COUNTER.idFromName(`company:${company}`) when deploying via `cf`.",
      });
    }
    if (url.pathname === "/rows") {
      const companyId = request.headers.get("x-company-id");
      return Response.json({
        tenantHeader: companyId,
        note: "Wire Neon client inside fetchTenantNotes() using .dev.vars DATABASE_URL before live deploy.",
      });
    }
    return Response.json({ error: "Not found" }, { status: 404 });
  },
};
