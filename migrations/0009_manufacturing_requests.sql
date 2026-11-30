CREATE TABLE IF NOT EXISTS manufacturing_requests (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  company_email TEXT NOT NULL,
  company_name TEXT NOT NULL DEFAULT '',
  partner_type TEXT NOT NULL CHECK (partner_type IN ('oem', 'distributor', 'workshop')),
  request_type TEXT NOT NULL CHECK (request_type IN ('dossier', 'audit')),
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_manufacturing_requests_created_at ON manufacturing_requests(created_at);
CREATE INDEX IF NOT EXISTS idx_manufacturing_requests_request_type ON manufacturing_requests(request_type, status);
