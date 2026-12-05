CREATE TABLE IF NOT EXISTS sessions (sid TEXT PRIMARY KEY,state TEXT,token TEXT,created INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_sessions_created ON sessions(created);