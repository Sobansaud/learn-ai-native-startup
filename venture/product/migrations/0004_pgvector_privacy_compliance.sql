-- Step 31, 32, 33, 37 Migration: pgvector Search, Privacy Placeholders, Audit Logs & Billing Metering
-- Apply on Neon dev branch first, then production.

CREATE EXTENSION IF NOT EXISTS vector;

-- Step 31: Placeholder mapping (personal data — strict tenant RLS + 72h TTL cleanup)
CREATE TABLE IF NOT EXISTS privacy_placeholders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id TEXT NOT NULL,
  placeholder TEXT NOT NULL,
  real_value TEXT NOT NULL,
  label TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL
);
ALTER TABLE privacy_placeholders ENABLE ROW LEVEL SECURITY;
ALTER TABLE privacy_placeholders FORCE ROW LEVEL SECURITY;
CREATE POLICY privacy_placeholders_tenant ON privacy_placeholders
  USING (company_id = current_setting('app.company_id', true))
  WITH CHECK (company_id = current_setting('app.company_id', true));

-- Step 32: Customer Documents & Passages (1,024-dim bge-m3 embeddings + FTS tsvector)
CREATE TABLE IF NOT EXISTS documents (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  title TEXT NOT NULL,
  content_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (company_id, id)
);
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents FORCE ROW LEVEL SECURITY;
CREATE POLICY documents_tenant ON documents
  USING (company_id = current_setting('app.company_id', true))
  WITH CHECK (company_id = current_setting('app.company_id', true));

CREATE TABLE IF NOT EXISTS passages (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  document_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  line_start INT NOT NULL,
  line_end INT NOT NULL,
  text TEXT NOT NULL,
  tsv tsvector GENERATED ALWAYS AS (to_tsvector('english', text)) STORED,
  embedding vector(1024) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE passages ENABLE ROW LEVEL SECURITY;
ALTER TABLE passages FORCE ROW LEVEL SECURITY;
CREATE POLICY passages_tenant ON passages
  USING (company_id = current_setting('app.company_id', true))
  WITH CHECK (company_id = current_setting('app.company_id', true));
CREATE INDEX IF NOT EXISTS passages_vec_idx ON passages USING hnsw (embedding vector_cosine_ops);
CREATE INDEX IF NOT EXISTS passages_fts_idx ON passages USING gin (tsv);

-- Step 32: Read-only KSoR Admitted Knowledge Passages (shared across all tenants, written only by publish job)
CREATE TABLE IF NOT EXISTS knowledge_passages (
  id TEXT PRIMARY KEY,
  rule_id TEXT NOT NULL,
  version TEXT NOT NULL,
  line_start INT NOT NULL,
  line_end INT NOT NULL,
  text TEXT NOT NULL,
  embedding vector(1024) NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Step 33: Append-only Audit Log for actions outside DSoR (sign-ins, role changes, exports, deletions, admin)
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id TEXT NOT NULL,
  actor_user_id TEXT NOT NULL,
  action TEXT NOT NULL,
  target_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs FORCE ROW LEVEL SECURITY;
CREATE POLICY audit_logs_tenant ON audit_logs
  USING (company_id = current_setting('app.company_id', true))
  WITH CHECK (company_id = current_setting('app.company_id', true));

-- Step 37: Accepted-result metering & disputes
CREATE TABLE IF NOT EXISTS billing_results (
  result_key TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  period TEXT NOT NULL,
  accepted_by TEXT NOT NULL,
  amount_minor BIGINT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL CHECK (status IN ('accepted', 'disputed', 'credited')),
  stripe_idempotency_key TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE billing_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_results FORCE ROW LEVEL SECURITY;
CREATE POLICY billing_results_tenant ON billing_results
  USING (company_id = current_setting('app.company_id', true))
  WITH CHECK (company_id = current_setting('app.company_id', true));
