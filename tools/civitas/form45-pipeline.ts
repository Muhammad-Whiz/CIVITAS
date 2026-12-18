/**
 * CIVITAS Form-45 evidence pipeline (spec Phase 7).
 * STAGES: ingestion → OCR → polling-station identification → constituency association
 *         → result extraction → duplicate detection → conflict detection → human verification → source preservation
 *
 * STATUS: infrastructure skeleton. No corpus ingested yet (acquisition pending).
 * HARD RULE: an OCR extraction is NEVER treated as verified election data until a human
 * verifier sets verified=true. Originals and extraction history are preserved immutably.
 *
 * Usage:
 *   bun run tools/civitas/form45-pipeline.ts ingest <pdfPath> <constituencyId>
 *   bun run tools/civitas/form45-pipeline.ts status
 */
import { Database } from "bun:sqlite";
import { readFileSync, existsSync, mkdirSync, copyFileSync } from "fs";
import path from "path";

const ROOT = path.resolve(import.meta.dir, "..", "..");
const DB_PATH = path.join(ROOT, "db", "civitas.db");
mkdirSync(path.join(ROOT, "db", "form45-originals"), { recursive: true });

const db = new Database(DB_PATH);
db.exec(`
CREATE TABLE IF NOT EXISTS cv_form45_batches (
  id TEXT PRIMARY KEY,
  constituency_id TEXT NOT NULL,
  original_path TEXT NOT NULL,
  ingested_at TEXT NOT NULL,
  sha256 TEXT,
  notes TEXT
);
CREATE TABLE IF NOT EXISTS cv_form45_extractions (
  id TEXT PRIMARY KEY,
  batch_id TEXT NOT NULL REFERENCES cv_form45_batches(id),
  station_id TEXT,
  candidate_name TEXT,
  party TEXT,
  votes_ocr INTEGER,
  ocr_confidence REAL,
  duplicate_of TEXT,
  conflict_with TEXT,
  verified_by TEXT,            -- human verifier identity; NULL = unverified
  verified_at TEXT,
  status TEXT NOT NULL DEFAULT 'ocr-extracted' -- ocr-extracted|duplicate-flagged|conflict-flagged|human-verified|rejected
);
`);

const [, , cmd, arg1, arg2] = process.argv;

function sha256(buf: Uint8Array): string {
  return new Bun.CryptoHasher("sha256").update(buf).digest("hex");
}

if (cmd === "ingest") {
  const pdfPath = arg1;
  const constituencyId = arg2;
  if (!pdfPath || !constituencyId) {
    console.error("usage: form45-pipeline.ts ingest <pdfPath> <constituencyId>");
    process.exit(1);
  }
  if (!existsSync(pdfPath)) {
    console.error("file not found:", pdfPath);
    process.exit(1);
  }
  const buf = readFileSync(pdfPath);
  const hash = sha256(buf);
  const id = `b45-${hash.slice(0, 12)}`;
  const dest = path.join(ROOT, "db", "form45-originals", `${id}.pdf`);
  copyFileSync(pdfPath, dest); // source preservation — original kept immutably
  db.prepare(`INSERT OR IGNORE INTO cv_form45_batches (id, constituency_id, original_path, ingested_at, sha256, notes) VALUES (?,?,?,?,?,?)`)
    .run(id, constituencyId, dest, new Date().toISOString(), hash, "ingested; OCR pending engine wiring");
  console.log(`batch ${id} ingested for ${constituencyId} (sha256 ${hash.slice(0, 16)}…) — stage 2 (OCR) requires the OCR engine; extraction rows will be created with status 'ocr-extracted' and remain UNVERIFIED.`);
} else if (cmd === "status") {
  const batches = db.query(`SELECT * FROM cv_form45_batches`).all();
  const extractions = db.query(`SELECT status, COUNT(*) c FROM cv_form45_extractions GROUP BY status`).all();
  console.log(JSON.stringify({ batches, extractionStatusCounts: extractions, rule: "nothing here is verified election data until human verification" }, null, 1));
} else {
  console.log("CIVITAS Form-45 pipeline — stages: ingest <pdf> <constituency> | status");
}
