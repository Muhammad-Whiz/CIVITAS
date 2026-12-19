import { createClient, type Client, type Row } from "@libsql/client";
import type { RegistrationRecord } from "./types";

/**
 * Turso (libSQL) access for the Youth Club Abbottabad registration app.
 *
 * Credentials are read STRICTLY from process.env — never hardcoded:
 *   TURSO_DATABASE_URL   libsql://…turso.io
 *   TURSO_AUTH_TOKEN     eyJ…
 *
 * The registrations table is created lazily on first use (idempotent).
 * The schema below matches the shared production database exactly —
 * in particular `mobile_norm` (canonical +923XXXXXXXXX used for
 * dedupe/search), `status` and the optional `client_nonce`.
 */

let _client: Client | null = null;

export function db(): Client {
  if (!_client) {
    const url = process.env.TURSO_DATABASE_URL?.trim();
    const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
    if (!url || !authToken) {
      throw new Error(
        "Database is not configured: TURSO_DATABASE_URL and TURSO_AUTH_TOKEN must be set.",
      );
    }
    _client = createClient({ url, authToken });
  }
  return _client;
}

let _schema: Promise<void> | null = null;

/** Idempotent schema boot; runs once per server instance. */
export function ensureSchema(): Promise<void> {
  if (!_schema) {
    _schema = (async () => {
      const d = db();
      await d.execute(`
        CREATE TABLE IF NOT EXISTS registrations (
          id          TEXT PRIMARY KEY,
          reference   TEXT UNIQUE NOT NULL,
          full_name   TEXT NOT NULL,
          mobile      TEXT NOT NULL,
          mobile_norm TEXT NOT NULL,
          email       TEXT,
          age_bracket TEXT NOT NULL,
          city        TEXT NOT NULL DEFAULT 'Abbottabad',
          institution TEXT,
          attendees   INTEGER NOT NULL DEFAULT 1,
          comments    TEXT,
          client_nonce TEXT UNIQUE,
          status      TEXT NOT NULL DEFAULT 'confirmed',
          created_at  TEXT NOT NULL
        )
      `);
      await d.execute(
        `CREATE INDEX IF NOT EXISTS idx_registrations_created_at ON registrations (created_at)`,
      );
      await d.execute(
        `CREATE INDEX IF NOT EXISTS idx_registrations_mobile_norm ON registrations (mobile_norm)`,
      );
    })().catch((err) => {
      _schema = null; // allow retry on the next request
      throw err;
    });
  }
  return _schema;
}

export interface RegistrationRowRaw {
  id: string;
  reference: string;
  full_name: string;
  mobile: string;
  mobile_norm: string;
  email: string | null;
  age_bracket: string;
  city: string;
  institution: string | null;
  attendees: number;
  comments: string | null;
  created_at: string;
}

/** Map a libSQL row into the raw snake_case shape. */
export function rowToRaw(r: Row): RegistrationRowRaw {
  return {
    id: String(r.id ?? ""),
    reference: String(r.reference ?? ""),
    full_name: String(r.full_name ?? ""),
    mobile: String(r.mobile ?? ""),
    mobile_norm: String(r.mobile_norm ?? ""),
    email: r.email == null ? null : String(r.email),
    age_bracket: String(r.age_bracket ?? ""),
    city: String(r.city ?? ""),
    institution: r.institution == null ? null : String(r.institution),
    attendees: Number(r.attendees ?? 0),
    comments: r.comments == null ? null : String(r.comments),
    created_at: String(r.created_at ?? ""),
  };
}

/** Raw snake_case row -> camelCase API shape. */
export function rawToRecord(r: RegistrationRowRaw): RegistrationRecord {
  return {
    id: r.id,
    reference: r.reference,
    fullName: r.full_name,
    mobile: r.mobile,
    email: r.email,
    ageBracket: (r.age_bracket === "under-18" || r.age_bracket === "18-25" || r.age_bracket === "26+"
      ? r.age_bracket
      : "26+") as RegistrationRecord["ageBracket"],
    city: r.city,
    institution: r.institution,
    attendees: r.attendees,
    comments: r.comments,
    createdAt: r.created_at,
  };
}
