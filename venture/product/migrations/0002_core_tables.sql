-- Step 18–20: Core Multi-Tenant Neon Schema (FORCED Row-Level Security)
-- Apply to Neon dev branch before deploying. Never grant BYPASSRLS to app role.

-- 1. SSoR: Matters (one row per shop-month close)
CREATE TABLE IF NOT EXISTS matters (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  period TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE matters ENABLE ROW LEVEL SECURITY;
ALTER TABLE matters FORCE ROW LEVEL SECURITY;
CREATE POLICY matters_tenant ON matters
  USING (company_id = current_setting('app.company_id', true))
  WITH CHECK (company_id = current_setting('app.company_id', true));

-- 2. SSoR: Append-only Case Records (no UPDATE/DELETE granted to app role)
CREATE TABLE IF NOT EXISTS case_records (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  matter_id TEXT NOT NULL REFERENCES matters(id),
  kind TEXT NOT NULL CHECK (kind IN ('episode', 'claim', 'decision')),
  origin TEXT NOT NULL CHECK (origin IN ('observed', 'confirmed', 'reported', 'inferred')),
  summary TEXT NOT NULL,
  true_at TIMESTAMPTZ NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  supersedes_id TEXT REFERENCES case_records(id),
  ksor_refs JSONB NOT NULL DEFAULT '[]'::jsonb,
  dsor_evidence_id TEXT
);
ALTER TABLE case_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE case_records FORCE ROW LEVEL SECURITY;
CREATE POLICY case_records_tenant ON case_records
  USING (company_id = current_setting('app.company_id', true))
  WITH CHECK (company_id = current_setting('app.company_id', true));

-- 3. DSoR: Append-only Audit Table (decision BEFORE answer, intent BEFORE side effect)
CREATE TABLE IF NOT EXISTS dsor_audit (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  phase TEXT NOT NULL CHECK (phase IN ('DECISION', 'INTENT', 'OUTCOME')),
  user_id TEXT NOT NULL,
  role TEXT NOT NULL,
  action TEXT NOT NULL,
  status TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  detail TEXT NOT NULL,
  ksor_rule_ref TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE dsor_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE dsor_audit FORCE ROW LEVEL SECURITY;
CREATE POLICY dsor_audit_tenant ON dsor_audit
  USING (company_id = current_setting('app.company_id', true))
  WITH CHECK (company_id = current_setting('app.company_id', true));

-- 4. Transactional Outbox (Step 19)
CREATE TABLE IF NOT EXISTS outbox (
  event_id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  processed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbox FORCE ROW LEVEL SECURITY;
CREATE POLICY outbox_tenant ON outbox
  USING (company_id = current_setting('app.company_id', true))
  WITH CHECK (company_id = current_setting('app.company_id', true));

-- 5. Verified WhatsApp Phone Links (Step 20)
CREATE TABLE IF NOT EXISTS member_phone_links (
  phone_e164 TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  company_id TEXT NOT NULL,
  verified_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE member_phone_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE member_phone_links FORCE ROW LEVEL SECURITY;
CREATE POLICY phone_links_tenant ON member_phone_links
  USING (company_id = current_setting('app.company_id', true))
  WITH CHECK (company_id = current_setting('app.company_id', true));

-- Revoke UPDATE/DELETE on append-only audit & case_records from app role (replace role name if needed)
-- REVOKE UPDATE, DELETE ON dsor_audit, case_records FROM ledger_worker;
