-- Pine Hills INAHS — Announcement system expansion
-- Adds: shortDescription, fullDetails, imageUrl, buttonLabel, destinationUrl,
--        secondaryLabel, secondaryUrl, displayFormat, priority, startDate,
--        expiryDate, isActive
-- Run on production D1:
--   wrangler d1 execute pine-hills-db --remote --file=./prisma/migrations/announcement_system_expansion.sql

ALTER TABLE Announcement ADD COLUMN shortDescription TEXT;
ALTER TABLE Announcement ADD COLUMN fullDetails TEXT;
ALTER TABLE Announcement ADD COLUMN imageUrl TEXT;
ALTER TABLE Announcement ADD COLUMN buttonLabel TEXT;
ALTER TABLE Announcement ADD COLUMN destinationUrl TEXT;
ALTER TABLE Announcement ADD COLUMN secondaryLabel TEXT;
ALTER TABLE Announcement ADD COLUMN secondaryUrl TEXT;
ALTER TABLE Announcement ADD COLUMN displayFormat TEXT DEFAULT 'popup';
ALTER TABLE Announcement ADD COLUMN priority INTEGER DEFAULT 0;
ALTER TABLE Announcement ADD COLUMN startDate DATETIME;
ALTER TABLE Announcement ADD COLUMN expiryDate DATETIME;
ALTER TABLE Announcement ADD COLUMN isActive BOOLEAN DEFAULT 1;

-- Seed: KMU MBBS/BDS Merit List announcement (cinematic popup)
INSERT INTO Announcement (
  id, title, body, shortDescription, fullDetails, imageUrl,
  audience, category, buttonLabel, destinationUrl,
  secondaryLabel, secondaryUrl,
  displayFormat, priority, startDate, expiryDate,
  isActive, isPinned, isPublished, publishedAt, createdAt
) VALUES (
  'ann-kmu-merit-2026',
  'KMU MBBS / BDS Admissions 2026–27',
  'The provisional merit lists have been displayed. Candidates should check their merit-list status and upload any required deficiency documents through the official KMU admission portal. This is an official KMU information announcement shared by Pine Hills INAHS. Pine Hills INAHS itself does not admit MBBS/BDS students.',
  'Merit list released — check your status on the official KMU portal.',
  'The provisional merit lists for KMU MBBS/BDS Admissions 2026–27 have been displayed. Candidates should check their merit-list status and upload any required deficiency documents through the official KMU admission portal. The application deadline of October 21, 2026 has passed. This is an official KMU information announcement shared by Pine Hills INAHS. Pine Hills itself does not admit MBBS/BDS students.',
  NULL,
  'PUBLIC',
  'MeritList',
  'VIEW MERIT LIST',
  'https://cas.kmu.edu.pk/list.php',
  'KMU Admission Portal',
  'https://cas.kmu.edu.pk/',
  'popup',
  100,
  datetime('now'),
  datetime('now', '+90 days'),
  1,
  1,
  1,
  datetime('now'),
  datetime('now')
)
ON CONFLICT(id) DO UPDATE SET
  shortDescription = excluded.shortDescription,
  fullDetails = excluded.fullDetails,
  buttonLabel = excluded.buttonLabel,
  destinationUrl = excluded.destinationUrl,
  secondaryLabel = excluded.secondaryLabel,
  secondaryUrl = excluded.secondaryUrl,
  displayFormat = excluded.displayFormat,
  priority = excluded.priority,
  isActive = 1,
  isPinned = 1;

-- Seed: December 15 deadline campaign (topbar + feature banner)
INSERT INTO Announcement (
  id, title, body, shortDescription, fullDetails, imageUrl,
  audience, category, buttonLabel, destinationUrl,
  secondaryLabel, secondaryUrl,
  displayFormat, priority, startDate, expiryDate,
  isActive, isPinned, isPublished, publishedAt, createdAt
) VALUES (
  'ann-dec15-deadline-2026',
  'Last Admission Date — December 15',
  'Limited seats available across all eight programmes. Apply before December 15, 2026 to secure your place at Pine Hills INAHS.',
  'Limited seats. Apply before December 15, 2026.',
  'Pine Hills INAHS is accepting applications for Session 2026 across all eight KMU-affiliated programmes: BS Nursing, Post RN BSN, BS Radiology Technology, BS Anesthesia Technology, BS Surgical Technology. The last admission date is December 15, 2026. Limited seats are available — apply early to secure your place.',
  NULL,
  'PUBLIC',
  'Admissions',
  'APPLY NOW',
  '/admissions',
  'View Programs',
  '/academics',
  'all',
  90,
  datetime('now'),
  '2026-12-15T23:59:59Z',
  1,
  1,
  1,
  datetime('now'),
  datetime('now')
)
ON CONFLICT(id) DO UPDATE SET
  shortDescription = excluded.shortDescription,
  buttonLabel = excluded.buttonLabel,
  destinationUrl = excluded.destinationUrl,
  displayFormat = excluded.displayFormat,
  priority = excluded.priority,
  expiryDate = '2026-12-15T23:59:59Z',
  isActive = 1,
  isPinned = 1;
