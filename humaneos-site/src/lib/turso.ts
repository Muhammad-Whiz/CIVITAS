import { createClient, type Client } from "@libsql/client";
import { createHash } from "crypto";
import { mkdirSync } from "fs";
import path from "path";

/**
 * HUMANITY OS · shared program database (Turso / libSQL).
 *
 * ONE database serves the whole Humanity OS program:
 *   - the MuhammadWhiz portfolio (muhammadwhiz.vercel.app)
 *   - the Humanity OS public site (humaneos.vercel.app — this project)
 *
 * Production (Vercel): set BOTH env vars on BOTH Vercel projects
 * so the two deployments genuinely share one store:
 *   TURSO_DATABASE_URL   libsql://…-….turso.io
 *   TURSO_AUTH_TOKEN     eyJ…
 *
 * Local development: no env vars needed — falls back to a local
 * libSQL file (db/humaneos-shared.db), same schema, same code paths.
 *
 * Tables (created lazily, idempotent — see ensureSchema):
 *   messages       contact enquiries from both sites (source column)
 *   signups        early-access / waitlist signups
 *   status_events  the honest cross-site R&D changelog
 *   demo_events    the crisis-sandbox session ledger — ISOLATED:
 *                  every row carries simulated=1 and session ids are
 *                  `sim_…`. Production surfaces must never read from
 *                  this table; it exists only for the /demo sandbox.
 */

export type TursoSource = "muhammadwhiz" | "humanity-os";

/**
 * Local libSQL fallback path. Built through env-var indirection on
 * purpose: a literal path.join(process.cwd(), "db", "…") is picked
 * up by Next.js output file tracing, which then fails the deploy
 * when the local database file is absent from the build image.
 */
function localDbPath(): string {
  const dir = process.env.TURSO_LOCAL_DIR || "db";
  const name = process.env.TURSO_LOCAL_NAME || "humaneos-shared.db";
  const full = path.join(process.cwd(), dir, name);
  // The fallback database must work even when the db/ directory does
  // not exist in a fresh clone or build image — create it on demand.
  try {
    mkdirSync(path.dirname(full), { recursive: true });
  } catch {
    // fall through — the client will surface a real error if unwritable
  }
  return full;
}

let _client: Client | null = null;
let _schema: Promise<void> | null = null;

export function sharedDb(): Client {
  if (!_client) {
    const url = process.env.TURSO_DATABASE_URL?.trim() || `file:${localDbPath()}`;
    const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || undefined;
    _client = createClient({ url, authToken });
  }
  return _client;
}

/** True when the deployment is wired to the shared Turso cloud DB. */
export function isTursoLive(): boolean {
  return Boolean(process.env.TURSO_DATABASE_URL?.trim());
}

/** Idempotent schema boot. Runs once per serverless instance. */
export function ensureSchema(): Promise<void> {
  if (!_schema) {
    _schema = (async () => {
      const db = sharedDb();
      await db.execute(`
        CREATE TABLE IF NOT EXISTS messages (
          id         TEXT PRIMARY KEY,
          source     TEXT NOT NULL,
          name       TEXT NOT NULL,
          email      TEXT NOT NULL,
          subject    TEXT NOT NULL,
          body       TEXT NOT NULL,
          created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
        )
      `);
      await db.execute(`
        CREATE TABLE IF NOT EXISTS signups (
          id         TEXT PRIMARY KEY,
          source     TEXT NOT NULL,
          name       TEXT NOT NULL,
          email      TEXT NOT NULL,
          org        TEXT,
          role       TEXT,
          interest   TEXT,
          created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
        )
      `);
      await db.execute(`
        CREATE TABLE IF NOT EXISTS status_events (
          id    TEXT PRIMARY KEY,
          ts    TEXT NOT NULL,
          scope TEXT NOT NULL,
          title TEXT NOT NULL,
          detail TEXT,
          status TEXT NOT NULL
        )
      `);
      await db.execute(`
        CREATE TABLE IF NOT EXISTS demo_events (
          id         TEXT PRIMARY KEY,
          session_id TEXT NOT NULL,
          seq        INTEGER NOT NULL,
          step       INTEGER NOT NULL,
          kind       TEXT NOT NULL,
          payload    TEXT NOT NULL,
          prev_hash  TEXT,
          hash       TEXT NOT NULL,
          simulated  INTEGER NOT NULL DEFAULT 1,
          created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
        )
      `);
      await db.execute(
        "CREATE INDEX IF NOT EXISTS demo_events_session ON demo_events (session_id, seq)"
      );
    })().catch((err) => {
      _schema = null; // allow a retry on the next request
      throw err;
    });
  }
  return _schema;
}

export interface StatusEvent {
  id: string;
  ts: string;
  scope: string;
  title: string;
  detail?: string;
  status: string;
}

/**
 * Honest R&D changelog, shared by both sites. When the shared DB
 * carries events they are the truth; otherwise the caller falls
 * back to its own bundled baseline (never invented at runtime).
 */
export async function listStatusEvents(limit = 24): Promise<StatusEvent[]> {
  await ensureSchema();
  const rs = await sharedDb().execute({
    sql: "SELECT id, ts, scope, title, detail, status FROM status_events ORDER BY ts DESC LIMIT ?",
    args: [limit],
  });
  return rs.rows.map((r) => ({
    id: String(r.id),
    ts: String(r.ts),
    scope: String(r.scope),
    title: String(r.title),
    detail: r.detail == null ? undefined : String(r.detail),
    status: String(r.status),
  }));
}

/** Persist a contact enquiry. Returns the stored record id. */
export async function storeMessage(input: {
  source: TursoSource;
  name: string;
  email: string;
  subject: string;
  body: string;
}): Promise<string> {
  await ensureSchema();
  const id = `msg_${crypto.randomUUID()}`;
  await sharedDb().execute({
    sql: "INSERT INTO messages (id, source, name, email, subject, body) VALUES (?, ?, ?, ?, ?, ?)",
    args: [id, input.source, input.name, input.email, input.subject, input.body],
  });
  return id;
}

/** Persist an early-access signup. Returns the stored record id. */
export async function storeSignup(input: {
  source: TursoSource;
  name: string;
  email: string;
  org?: string;
  role?: string;
  interest?: string;
}): Promise<string> {
  await ensureSchema();
  const id = `sig_${crypto.randomUUID()}`;
  await sharedDb().execute({
    sql: "INSERT INTO signups (id, source, name, email, org, role, interest) VALUES (?, ?, ?, ?, ?, ?, ?)",
    args: [id, input.source, input.name, input.email, input.org ?? null, input.role ?? null, input.interest ?? null],
  });
  return id;
}

/* ── Crisis-sandbox session ledger (demo_events) ──────────────────
   The /demo sandbox persists every simulated action as a hash-linked
   event. This is REAL persistence of CLEARLY-MARKED simulated data:
   rows are written only through this module, always with
   simulated = 1 and a `sim_…` session id, so the sandbox namespace is
   structurally isolated from any production record. The chain links
   each event to its predecessor — the same append-only, integrity-
   verified design the production platform is being built around. */

export interface DemoEvent {
  id: string;
  sessionId: string;
  seq: number;
  step: number;
  kind: string;
  payload: string;
  prevHash: string | null;
  hash: string;
  createdAt: string;
}

const GENESIS = "0".repeat(64);

function demoHash(prevHash: string | null, seq: number, kind: string, payload: string): string {
  return createHash("sha256")
    .update(`${prevHash ?? GENESIS}|${seq}|${kind}|${payload}`)
    .digest("hex");
}

/** Append one simulated event to a sandbox session. */
export async function appendDemoEvent(input: {
  sessionId: string;
  step: number;
  kind: string;
  payload: string;
}): Promise<DemoEvent> {
  await ensureSchema();
  const db = sharedDb();
  const last = await db.execute({
    sql: "SELECT seq, hash FROM demo_events WHERE session_id = ? ORDER BY seq DESC LIMIT 1",
    args: [input.sessionId],
  });
  const seq = last.rows.length ? Number(last.rows[0].seq) + 1 : 1;
  const prevHash = last.rows.length ? String(last.rows[0].hash) : null;
  const hash = demoHash(prevHash, seq, input.kind, input.payload);
  const id = `dev_${crypto.randomUUID()}`;
  await db.execute({
    sql: `INSERT INTO demo_events
          (id, session_id, seq, step, kind, payload, prev_hash, hash, simulated)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
    args: [id, input.sessionId, seq, input.step, input.kind, input.payload, prevHash, hash],
  });
  return {
    id,
    sessionId: input.sessionId,
    seq,
    step: input.step,
    kind: input.kind,
    payload: input.payload,
    prevHash,
    hash,
    createdAt: new Date().toISOString(),
  };
}

/** Read a full sandbox session in order. */
export async function listDemoEvents(sessionId: string): Promise<DemoEvent[]> {
  await ensureSchema();
  const rs = await sharedDb().execute({
    sql: `SELECT id, session_id, seq, step, kind, payload, prev_hash, hash, created_at
          FROM demo_events WHERE session_id = ? ORDER BY seq ASC`,
    args: [sessionId],
  });
  return rs.rows.map((r) => ({
    id: String(r.id),
    sessionId: String(r.session_id),
    seq: Number(r.seq),
    step: Number(r.step),
    kind: String(r.kind),
    payload: String(r.payload),
    prevHash: r.prev_hash == null ? null : String(r.prev_hash),
    hash: String(r.hash),
    createdAt: String(r.created_at),
  }));
}

/**
 * Re-walk the integrity chain of a sandbox session and verify every
 * link. Returns which seq (if any) breaks the chain — used by the
 * sandbox's audit step so the visitor can verify the ledger live.
 */
export async function verifyDemoChain(sessionId: string): Promise<{
  events: number;
  intact: boolean;
  brokenAtSeq: number | null;
}> {
  const events = await listDemoEvents(sessionId);
  let prev: string | null = null;
  for (const e of events) {
    const expected = demoHash(prev, e.seq, e.kind, e.payload);
    if (e.hash !== expected || (e.prevHash ?? null) !== prev) {
      return { events: events.length, intact: false, brokenAtSeq: e.seq };
    }
    prev = e.hash;
  }
  return { events: events.length, intact: true, brokenAtSeq: null };
}

/** Delete a sandbox session — the sandbox's reset control. */
export async function deleteDemoSession(sessionId: string): Promise<number> {
  await ensureSchema();
  const rs = await sharedDb().execute({
    sql: "DELETE FROM demo_events WHERE session_id = ?",
    args: [sessionId],
  });
  return rs.rowsAffected;
}
