/**
 * One-shot: initialise the shared Humanity-OS-program database.
 *
 * Creates the shared tables and seeds the honest status_events
 * baseline (real, dated Phase Zero milestones). Safe to re-run.
 *
 * Usage:
 *   bun scripts/turso-init.ts                        # local file db
 *   TURSO_DATABASE_URL='libsql://…' TURSO_AUTH_TOKEN='…' bun scripts/turso-init.ts
 */
import { createClient } from "@libsql/client";
import path from "path";

const url = process.env.TURSO_DATABASE_URL?.trim() || `file:${path.join(process.cwd(), "db", "humaneos-shared.db")}`;
const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || undefined;

const db = createClient({ url, authToken });

const EVENTS = [
  ["pz-01", "2026-11-14T00:00:00Z", "humanity-os", "Phase Zero research corpus completed", "Twelve research files covering NGO tooling, offline-first field data, grant accounting, supply chain, beneficiary identity, MEAL, interoperability, early warning, privacy and standards — with sources.", "research"],
  ["pz-02", "2026-11-14T06:00:00Z", "humanity-os", "Architecture decisions recorded (7 ADRs)", "Stack, sync model, database topology, identity & auth, interoperability, no-fabrication doctrine, sovereignty ladder.", "research"],
  ["pz-03", "2026-11-15T00:00:00Z", "humanity-os", "380-task execution roadmap published", "The complete, individually numbered execution roadmap exists as the durable plan. No task is claimed done.", "roadmap"],
  ["pz-04", "2026-11-15T06:00:00Z", "humanity-os", "Public R&D site live — coming soon", "humaneos.vercel.app presents the problem, vision, planned modules and honest status. Nothing is presented as shipped software.", "live-site"],
  ["pz-05", "2026-11-15T08:00:00Z", "muhammadwhiz", "Shared program database wired (Turso/libSQL)", "Contact enquiries and early-access signups from both sites write to one shared store.", "development"],
  ["pz-06", "2026-11-16T05:00:00Z", "humanity-os", "Full public website completed — 22 routes", "Product modules, audience pages, pricing, protocol, developers and the OS workspace status page — every capability labelled honestly, nothing presented as shipped.", "development"],
  ["pz-07", "2026-11-16T06:00:00Z", "humanity-os", "Crisis intelligence preview live on real feeds", "USGS earthquakes and NASA EONET events served with per-feed health (live/cached/unavailable), freshness and an honest integration registry (ReliefWeb: configuration required).", "development"],
  ["pz-08", "2026-11-16T06:30:00Z", "humanity-os", "Crisis sandbox live — 13-step simulated walkthrough", "Interactive disaster-response sandbox on a hash-chained, append-only event ledger in an isolated simulated=1 namespace. Real machinery, clearly-marked fictional data.", "development"],
];

async function main() {
  console.log(`Initialising shared database: ${url.replace(/\/\/.*@/, "//***@")}`);

  await db.execute(`CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY, source TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL,
    subject TEXT NOT NULL, body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`);
  await db.execute(`CREATE TABLE IF NOT EXISTS signups (
    id TEXT PRIMARY KEY, source TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL,
    org TEXT, role TEXT, interest TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`);
  await db.execute(`CREATE TABLE IF NOT EXISTS status_events (
    id TEXT PRIMARY KEY, ts TEXT NOT NULL, scope TEXT NOT NULL, title TEXT NOT NULL,
    detail TEXT, status TEXT NOT NULL
  )`);
  await db.execute(`CREATE TABLE IF NOT EXISTS demo_events (
    id TEXT PRIMARY KEY, session_id TEXT NOT NULL, seq INTEGER NOT NULL, step INTEGER NOT NULL,
    kind TEXT NOT NULL, payload TEXT NOT NULL, prev_hash TEXT, hash TEXT NOT NULL,
    simulated INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`);
  await db.execute("CREATE INDEX IF NOT EXISTS demo_events_session ON demo_events (session_id, seq)");

  for (const [id, ts, scope, title, detail, status] of EVENTS) {
    await db.execute({
      sql: `INSERT INTO status_events (id, ts, scope, title, detail, status)
            VALUES (?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO NOTHING`,
      args: [id, ts, scope, title, detail, status],
    });
  }

  const check = await db.execute("SELECT COUNT(*) AS n FROM status_events");
  console.log(`status_events rows: ${check.rows[0].n}`);
  console.log("Done. Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN on BOTH Vercel projects (muhammadwhiz + humaneos) to share this database.");
}

main().catch((err) => {
  console.error("FAILED:", err);
  process.exit(1);
});
