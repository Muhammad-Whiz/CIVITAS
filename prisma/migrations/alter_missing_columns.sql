-- Alter existing prod tables to add missing columns that the
-- 20261021_cms_2026_expansion migration did NOT apply (because the
-- tables already existed in prod with a smaller column set, and
-- CREATE TABLE IF NOT EXISTS is a no-op on existing tables).
--
-- Task ID: BUILD-ALL-MODULES-1
-- Run BEFORE seed_all_modules.sql.

-- Syllabus: add outlineJson, instructor, status, createdAt, updatedAt
ALTER TABLE "Syllabus" ADD COLUMN "outlineJson" TEXT NOT NULL DEFAULT '[]';
ALTER TABLE "Syllabus" ADD COLUMN "instructor" TEXT;
ALTER TABLE "Syllabus" ADD COLUMN "status" TEXT NOT NULL DEFAULT 'draft';
ALTER TABLE "Syllabus" ADD COLUMN "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "Syllabus" ADD COLUMN "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- TransportRoute: add stopsJson, distanceKm, monthlyFare, isActive
ALTER TABLE "TransportRoute" ADD COLUMN "stopsJson" TEXT;
ALTER TABLE "TransportRoute" ADD COLUMN "distanceKm" REAL NOT NULL DEFAULT 0;
ALTER TABLE "TransportRoute" ADD COLUMN "monthlyFare" REAL NOT NULL DEFAULT 0;
ALTER TABLE "TransportRoute" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true;
