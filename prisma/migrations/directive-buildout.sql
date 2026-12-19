-- ============================================================
-- DIRECTIVE BUILD-OUT — additive migration for production D1
-- Applies the 4 new systems built in the December 2026 session.
-- Run: wrangler d1 execute pine-hills-db --remote --file=./prisma/migrations/directive-buildout.sql
-- SAFE: creates new tables / adds columns only. No data is dropped.
-- ============================================================

CREATE TABLE IF NOT EXISTS SeasonalTheme (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  occasionType TEXT DEFAULT 'NATIONAL',
  recurring INTEGER DEFAULT 1,
  startMonth INTEGER NOT NULL,
  startDay INTEGER NOT NULL,
  endMonth INTEGER NOT NULL,
  endDay INTEGER NOT NULL,
  bannerText TEXT,
  greeting TEXT,
  illustrationUrl TEXT,
  palette TEXT DEFAULT 'default',
  decorationsJson TEXT DEFAULT '{}',
  isActive INTEGER DEFAULT 0,
  priority INTEGER DEFAULT 0,
  createdAt TEXT DEFAULT (datetime('now')),
  updatedAt TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS StudentRequest (
  id TEXT PRIMARY KEY,
  referenceNo TEXT UNIQUE NOT NULL,
  studentId TEXT,
  studentName TEXT NOT NULL,
  rollNo TEXT,
  programName TEXT,
  semester INTEGER,
  requestType TEXT NOT NULL,
  subjectCodes TEXT,
  subject TEXT,
  reason TEXT NOT NULL,
  status TEXT DEFAULT 'Submitted',
  reviewerNote TEXT,
  reviewedBy TEXT,
  reviewedAt TEXT,
  processedAt TEXT,
  createdAt TEXT DEFAULT (datetime('now')),
  updatedAt TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_studentrequest_student ON StudentRequest(studentId);
CREATE INDEX IF NOT EXISTS idx_studentrequest_status ON StudentRequest(status);

CREATE TABLE IF NOT EXISTS Notification (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  type TEXT DEFAULT 'INFO',
  link TEXT,
  isRead INTEGER DEFAULT 0,
  createdAt TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_notification_user ON Notification(userId, isRead);

CREATE TABLE IF NOT EXISTS SystemNotification (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT,
  audience TEXT DEFAULT 'ALL',
  programSlug TEXT,
  semester INTEGER,
  section TEXT,
  sentBy TEXT,
  createdAt TEXT DEFAULT (datetime('now'))
);

-- MediaAsset extensions (ignore errors if columns already exist)
ALTER TABLE MediaAsset ADD COLUMN altText TEXT;
ALTER TABLE MediaAsset ADD COLUMN caption TEXT;
ALTER TABLE MediaAsset ADD COLUMN uploadedBy TEXT;

CREATE TABLE IF NOT EXISTS MediaChunk (
  id TEXT PRIMARY KEY,
  assetId TEXT NOT NULL,
  seq INTEGER NOT NULL,
  data TEXT NOT NULL,
  UNIQUE(assetId, seq)
);
CREATE INDEX IF NOT EXISTS idx_mediachunk_asset ON MediaChunk(assetId, seq);

-- Seed seasonal presets (idempotent by slug)
INSERT OR IGNORE INTO SeasonalTheme (id, name, slug, occasionType, recurring, startMonth, startDay, endMonth, endDay, bannerText, palette, decorationsJson, isActive, priority, createdAt, updatedAt)
VALUES
  ('theme-pakistan-day', 'Pakistan Day', 'pakistan-day', 'NATIONAL', 1, 3, 23, 3, 23, 'Pakistan Day — 23 March', 'greenwhite', '{"flags":true,"stars":true}', 1, 40, datetime('now'), datetime('now')),
  ('theme-independence', 'Independence Day', 'independence-day', 'NATIONAL', 1, 8, 13, 8, 15, 'Independence Day — 14 August', 'greenwhite', '{"flags":true,"stars":true}', 1, 50, datetime('now'), datetime('now')),
  ('theme-quaid', 'Quaid-e-Azam Day', 'quaid-e-azam-day', 'NATIONAL', 1, 12, 25, 12, 25, 'Quaid-e-Azam Day — 25 December', 'commemorative', '{"stars":true}', 1, 45, datetime('now'), datetime('now')),
  ('theme-kashmir', 'Kashmir Day', 'kashmir-day', 'NATIONAL', 1, 2, 5, 2, 5, 'Kashmir Solidarity Day — 5 February', 'commemorative', '{}', 1, 40, datetime('now'), datetime('now')),
  ('theme-defence', 'Defence Day', 'defence-day', 'NATIONAL', 1, 9, 6, 9, 6, 'Defence Day of Pakistan — 6 September', 'commemorative', '{}', 1, 40, datetime('now'), datetime('now')),
  ('theme-labour', 'Labour Day', 'labour-day', 'NATIONAL', 1, 5, 1, 5, 1, 'Labour Day — 1 May', 'default', '{}', 1, 30, datetime('now'), datetime('now')),
  ('theme-christmas', 'Christmas', 'christmas', 'SEASONAL', 1, 12, 24, 12, 26, 'Merry Christmas', 'festive', '{"snowfall":true,"lights":true}', 1, 35, datetime('now'), datetime('now')),
  ('theme-eid-fitr', 'Eid-ul-Fitr', 'eid-ul-fitr', 'RELIGIOUS', 1, 1, 1, 1, 1, 'Eid Mubarak', 'festive', '{"lanterns":true,"moon":true,"stars":true}', 0, 50, datetime('now'), datetime('now')),
  ('theme-eid-adha', 'Eid-ul-Adha', 'eid-ul-adha', 'RELIGIOUS', 1, 1, 1, 1, 1, 'Eid Mubarak', 'festive', '{"lanterns":true,"moon":true,"stars":true}', 0, 50, datetime('now'), datetime('now'));
