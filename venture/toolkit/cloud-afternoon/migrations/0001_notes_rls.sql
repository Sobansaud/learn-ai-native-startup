-- Step 05: Multi-tenant `notes` table with FORCED Row-Level Security (RLS)
-- Run on a Neon dev branch first. Never grant BYPASSRLS to the Worker role.

CREATE TABLE IF NOT EXISTS notes (
  id BIGSERIAL PRIMARY KEY,
  company_id TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable AND force RLS so even the table owner cannot bypass tenant filtering.
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes FORCE ROW LEVEL SECURITY;

-- Restrictive policy: a transaction sees and writes ONLY rows matching current_setting('app.company_id', true).
DROP POLICY IF EXISTS notes_tenant_isolation ON notes;
CREATE POLICY notes_tenant_isolation ON notes
  USING (company_id = current_setting('app.company_id', true))
  WITH CHECK (company_id = current_setting('app.company_id', true));

-- Application role WITHOUT BYPASSRLS (replace password before running live).
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ledger_worker') THEN
    CREATE ROLE ledger_worker LOGIN PASSWORD 'REPLACE_WITH_STRONG_SECRET' NOBYPASSRLS;
  END IF;
END $$;

GRANT SELECT, INSERT, UPDATE, DELETE ON notes TO ledger_worker;
GRANT USAGE, SELECT ON SEQUENCE notes_id_seq TO ledger_worker;

-- Synthetic seed data for two made-up shops (safe to commit).
INSERT INTO notes (company_id, body) VALUES
  ('company-a', 'Corner Loaf Bakery: close December books by Jan 7'),
  ('company-a', 'Corner Loaf Bakery: verify flour invoice #101'),
  ('company-b', 'Oak Street Hardware: review seasonal tool inventory');
