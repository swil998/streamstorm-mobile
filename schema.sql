CREATE TABLE IF NOT EXISTS sessions (sid TEXT PRIMARY KEY,state TEXT,token TEXT,created INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_sessions_created ON sessions(created);

-- Multi-account authorization tables (also created automatically by the Pages Function).
CREATE TABLE IF NOT EXISTS accounts (
  account_id TEXT PRIMARY KEY,
  owner_sid TEXT NOT NULL,
  channel_id TEXT NOT NULL,
  channel_name TEXT NOT NULL,
  token TEXT NOT NULL,
  created INTEGER NOT NULL,
  UNIQUE(owner_sid, channel_id)
);
CREATE INDEX IF NOT EXISTS idx_accounts_owner ON accounts(owner_sid);
CREATE TABLE IF NOT EXISTS auth_flows (
  state TEXT PRIMARY KEY,
  owner_sid TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_auth_flows_created ON auth_flows(created);
