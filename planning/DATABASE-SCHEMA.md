# Humanity OS — Database Schema

**Updated 2026-11-16.** This document records (1) the **exact current schema** of the shared program database as created in code, (2) the **isolation rules** that keep simulated data out of production surfaces, and (3) the **planned production schema direction**, which is designed-only and has no schema specification yet.

Sources of truth, verified by direct read on 2026-11-16:
- `humaneos-site/src/lib/turso.ts` (site copy — creates all 4 tables + 1 index)
- `src/lib/turso.ts` (portfolio copy — creates the same 3 core tables; no demo tables)
- Both files create schema lazily and idempotently via `ensureSchema()` (CREATE TABLE IF NOT EXISTS), run once per serverless instance.

## 1. Current store: one shared libSQL database

- **Production (intended, pending credentials):** a single Turso cloud database, addressed by `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN`, set on **both** Vercel projects (`muhammadwhiz` and `humaneos`). Creation (`turso db create`) and seeding (`bun run turso:init`, `humaneos-site/scripts/turso-init.ts`) have not yet been run — no production Turso database exists as of 2026-11-16 (`turso` CLI logged out in sandbox).
- **Development (working today):** with no env vars, each project falls back to a local libSQL file — `db/humaneos-shared.db` (site) and `db/whiz-shared.db` (portfolio). Directory created on demand; path configurable via `TURSO_LOCAL_DIR` / `TURSO_LOCAL_NAME`.

The two code copies are deliberately near-identical so both deployments run the same schema and code paths. The site copy additionally owns the sandbox tables.

## 2. Current tables (exact columns as created)

### 2.1 `messages` — contact enquiries from both sites

```sql
CREATE TABLE IF NOT EXISTS messages (
  id         TEXT PRIMARY KEY,                          -- msg_<uuid>
  source     TEXT NOT NULL,                             -- 'muhammadwhiz' | 'humanity-os'
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  subject    TEXT NOT NULL,                             -- enum-validated at API layer
  body       TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
```

Written by: `storeMessage()` (both copies). Readers: none in the public site code (intake-only today); no admin surface exists.

### 2.2 `signups` — early-access / waitlist registrations

```sql
CREATE TABLE IF NOT EXISTS signups (
  id         TEXT PRIMARY KEY,                          -- sig_<uuid>
  source     TEXT NOT NULL,                             -- 'muhammadwhiz' | 'humanity-os'
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  org        TEXT,                                      -- nullable
  role       TEXT,                                      -- nullable; enum-validated at API layer
  interest   TEXT,                                      -- nullable
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
```

Written by: `storeSignup()` (both copies). Readers: none.

### 2.3 `status_events` — the honest cross-site R&D changelog

```sql
CREATE TABLE IF NOT EXISTS status_events (
  id     TEXT PRIMARY KEY,
  ts     TEXT NOT NULL,
  scope  TEXT NOT NULL,                                  -- e.g. 'humanity-os' | 'muhammadwhiz'
  title  TEXT NOT NULL,
  detail TEXT,                                           -- nullable
  status TEXT NOT NULL                                   -- e.g. research | roadmap | live-site | development
);
```

Read by `listStatusEvents(limit = 24)` and served by `GET /api/status` on both sites. Degradation contract: if the DB is unreachable, `/api/status` returns 8 bundled baseline milestones (real, dated Phase Zero/2 entries in `humaneos-site/src/app/api/status/route.ts`) with `source: "baseline"`; when the DB is live it returns `source: "shared-db"` (env vars present) or `"shared-db-local"` (local file). Rows are never invented at runtime.

### 2.4 `demo_events` — crisis-sandbox session ledger (ISOLATED)

```sql
CREATE TABLE IF NOT EXISTS demo_events (
  id         TEXT PRIMARY KEY,                          -- dev_<uuid>
  session_id TEXT NOT NULL,                             -- sim_<uuid>
  seq        INTEGER NOT NULL,                          -- per-session monotonic sequence
  step       INTEGER NOT NULL,                          -- walkthrough step 1..13
  kind       TEXT NOT NULL,                             -- lowercase token, API-validated
  payload    TEXT NOT NULL,                             -- JSON string, ≤4096 chars
  prev_hash  TEXT,                                      -- NULL for the first event of a session
  hash       TEXT NOT NULL,                             -- sha256(prev_hash|seq|kind|payload)
  simulated  INTEGER NOT NULL DEFAULT 1,                -- ALWAYS 1; column exists for defense in depth
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS demo_events_session ON demo_events (session_id, seq);
```

Written/read only by `appendDemoEvent()`, `listDemoEvents()`, `verifyDemoChain()`, `deleteDemoSession()` and the `/api/demo` route. Hash semantics: genesis `prev_hash` is NULL and hashes are computed over `sha256(prev_hash ?? "0"×64 | seq | kind | payload)`.

## 3. Isolation rules (sandbox vs production data)

1. **Structural namespace.** All sandbox rows live in the dedicated `demo_events` table. No production surface (`/api/status`, `/api/contact`, `/api/access`, `/api/feeds`, any page) contains a code path that reads `demo_events`. Verified by inspection of all 6 route files on 2026-11-16.
2. **Row-level markers.** Every insert sets `simulated = 1` (hard-coded in the INSERT, not client-controlled). Session ids always match `^sim_[a-z0-9-]{10,64}$`; the API rejects any other id shape with 400.
3. **Fictional content.** The sandbox narrative is fictional and watermarked SIM in the UI. No real person, org, place or donor record is created by the walkthrough.
4. **Session-scoped lifetime.** `DELETE ?session=…` removes exactly one `sim_…` session; there is no API that touches more than one session, and none that touches non-sandbox tables.
5. **No cross-contamination of writes.** The only shared-store writes from `/api/demo` target `demo_events`; the only writes from `/api/contact` and `/api/access` target `messages`/`signups`.

## 4. Planned production schema direction (DESIGNED ONLY — nothing built)

This section restates design intent from `docs/strategy/02-MASTER-ARCHITECTURE.md` and the ADRs. **There is no schema specification document yet** — the roadmap tasks that would produce it (HOS-034 event-ledger schema, HOS-035 tenancy model, HOS-038 beneficiary data model, HOS-037 consent model) are all marked **Not started**. Nothing below may be read as an implemented schema.

- **Org/workspace/event-core model (design intent):** Organizations → Workspaces → Country/Regional offices → Projects → Teams → Users, with every operational query org-scoped and a mandatory tenant-isolation test suite.
- **Event core (design intent):** an append-only, hash-chained event ledger as the system of record for operational history; corrections as compensating events (financial history never silently edited). The `demo_events` table is a small-scale demonstration of this pattern, not the production schema.
- **Record stores (design intent, ADR-001/003):** managed Postgres as system of record; Turso/libSQL as a gated candidate for field-replica edge sync (Phase 1 Go/No-Go spike); IndexedDB (+ optional SQLite-WASM/OPFS) for browser-local persistence; S3-compatible object storage for media/evidence with region-selectable buckets.
- **Honest note on the current store:** the present 4-table libSQL database is an intake/changelog/sandbox store for two public websites. It is **not** the platform's system of record, carries no tenancy model, and no migration path from it to the event core has been designed or written.
