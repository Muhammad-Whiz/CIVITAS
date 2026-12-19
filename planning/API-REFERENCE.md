# Humanity OS — API Reference

**Updated 2026-11-16.** This documents the **actual** API surface of the Humanity OS public site (`humaneos-site/src/app/api/*`), exactly as the code behaves, verified by direct read of every route file on 2026-11-16. All endpoints are keyless, return JSON, and run on the Node runtime with `dynamic = "force-dynamic"`.

**Planned endpoints** (org graph, auth, events, sync, modules) are listed in a separate section at the end and must never be confused with the implemented surface.

## Endpoint summary

| # | Endpoint | Method | Auth | Persistence | Status codes |
|---|---|---|---|---|---|
| 1 | `/api/health` | GET | none | none | 200 |
| 2 | `/api/status` | GET | none | read `status_events` | 200 (never errors out loud — falls back to baseline) |
| 3 | `/api/contact` | POST | none | insert `messages` | 200, 400, 413, 415 |
| 4 | `/api/access` | POST | none | insert `signups` | 200, 400, 413, 415 |
| 5 | `/api/feeds` | GET | none | none (external fetch + memory cache) | 200, 500 |
| 6 | `/api/demo` | POST / GET / DELETE | none | `demo_events` (isolated) | 200, 400, 413, 415, 503 |

No authentication exists anywhere on this surface. That is acceptable only because the surface stores nothing beyond contact/signup rows and clearly-simulated sandbox events. See `SECURITY-ARCHITECTURE.md`.

---

## 1. GET /api/health

Minimal liveness probe (`humaneos-site/src/app/api/health/route.ts`). No database, no counters, no fabricated state.

```json
{ "ok": true }
```

## 2. GET /api/status

Shared R&D changelog (`route.ts` + `listStatusEvents()` in `humaneos-site/src/lib/turso.ts`).

- Reads the latest 24 rows of `status_events` (ordered `ts DESC`).
- Response: `{ "source": "shared-db" | "shared-db-local" | "baseline", "events": [...] }`, `Cache-Control: no-store`.
- `shared-db` = Turso env vars present; `shared-db-local` = local libSQL fallback; `baseline` = DB unreachable or empty, returning 8 bundled real milestones (`pz-01`…`pz-08`, dated 2026-11-14 → 2026-11-16: research corpus, 7 ADRs, 380-task roadmap, site live, shared DB wired, 22-route website, feeds preview, crisis sandbox).
- The endpoint degrades gracefully rather than returning an error; status honesty never depends on DB uptime.

Event shape:

```json
{
  "id": "pz-08",
  "ts": "2026-11-16T06:30:00Z",
  "scope": "humanity-os",
  "title": "Crisis sandbox live — 13-step simulated walkthrough",
  "detail": "…",
  "status": "development"
}
```

## 3. POST /api/contact

Stores a contact enquiry into `messages` with `source = "humanity-os"` (`route.ts` + `storeMessage()`).

**Request contract (in order of enforcement):**

| Step | Rule | Failure |
|---|---|---|
| 1 | `Content-Type` must include `application/json` | `415` `{ "ok": false, "error": "Content-Type must be application/json" }` |
| 2 | Body ≤ 20 KB (`MAX_BYTES = 20 * 1024`, byte-accurate via `TextEncoder`) | `413` `{ "ok": false, "error": "Payload too large" }` |
| 3 | Body must parse as JSON | `400` `{ "ok": false, "error": "Invalid JSON" }` |
| 4 | Honeypot `organization_website` must be **empty/absent**; a non-empty string returns silent success **before any validation or storage** | — `{ "ok": true, "stored": true }` (nothing stored) |
| 5 | zod schema (below) | `400` with the first issue message |
| 6 | Insert attempt | success `200 { "ok": true, "stored": true }`; **storage failure also returns `200 { "ok": true, "stored": false }`** — internals never leak |

**Schema (zod, verbatim limits):**

```ts
{
  name:    z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email:   z.string().trim().email("A valid email is required").max(254),
  subject: z.enum(["partnership", "pilot", "research", "advisory", "other"]),
  message: z.string().trim().min(20, "Message must be at least 20 characters").max(4000),
}
```

Browser-verified 2026-11-16: real submissions persist with `stored: true`; row appears in `messages` with `source=humanity-os`.

## 4. POST /api/access

Early-access interest signup into `signups` (`source = "humanity-os"`). Identical contract to `/api/contact` (415 JSON-only, 20 KB cap, same honeypot, same no-leak `stored:false` failure shape). Registration records interest only — nothing is provisioned, no account is created.

**Schema (zod):**

```ts
{
  name:     z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email:    z.string().trim().email("A valid email is required").max(254),
  org:      z.string().trim().max(120).optional(),
  role:     z.enum(["ngo","un-agency","donor","field-ops","researcher","developer","other"]).optional(),
  interest: z.string().trim().max(400).optional(),
}
```

## 5. GET /api/feeds

Live public crisis-feed preview (`route.ts` + `humaneos-site/src/lib/feeds.ts`).

Response shape:

```json
{
  "ok": true,
  "generatedAt": "<ISO 8601>",
  "feeds": [ FeedStatus, FeedStatus ],
  "registry": [ RegistryRow × 6 ]
}
```

- `Cache-Control: no-store`.
- Configured feeds: **USGS** Earthquake Hazards M2.5+ past day (GeoJSON, TTL 300 s) and **NASA EONET v3** open events (`?status=open&limit=30&days=30`, TTL 900 s). Fetch timeout 12 s, `cache: "no-store"` upstream. Items normalized to `FeedItem { id, title, kind, place?, time, url, lat?, lon?, extra? }`, newest-first, max 25 per feed. Provider records are never generated, altered or extrapolated; every item links to its canonical source page.
- Programming-error path (only reachable if the per-feed degradation itself fails): HTTP 500 `{ "ok": false, "error": "feed pipeline failure", "detail": "…", "generatedAt": "…" }`.

### Feed health vocabulary (`FeedHealth`, exact)

| Value | Meaning |
|---|---|
| `live` | Fetched successfully within the TTL |
| `cached` | Source unreachable; serving last-known-good data with an explicit note ("verify at source before operational use") |
| `unavailable` | Never fetched, or fetch failed with no cache; items `[]`; note states no simulated/invented substitute is provided |
| `configuration-required` | A real integration blocked on a provider credential (ReliefWeb) |
| `planned` | Investigated pathway, not yet implemented (GDACS, FIRMS, Copernicus) |

`FeedStatus` per feed: `{ id, label, provider, docUrl, license, health, fetchedAt (ISO or null), ttlSeconds, note (null when live), items }`.

### Registry rows (verbatim statuses from `getIntegrationRegistry()`)

| id | provider | status | note (abridged) | docUrl |
|---|---|---|---|---|
| usgs | USGS Earthquake Hazards Program | live | Public GeoJSON, keyless; served with per-fetch freshness + health | earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php |
| eonet | NASA EONET v3 | live | Public JSON, keyless; per-fetch freshness + health | eonet.gsfc.nasa.gov/docs/v3 |
| reliefweb | ReliefWeb (OCHA) | configuration-required | v1 retired (HTTP 410); v2 needs an approved appname; no connection claimed | apidoc.reliefweb.int |
| gdacs | GDACS (EC/JRC) | planned | REST event endpoints returned 404 at integration time; RSS/XML under investigation | gdacs.org |
| firms | NASA FIRMS | planned | Map key free but attribution/licence review pending; not integrated | firms.modaps.eosdis.nasa.gov/api/map_key |
| copernicus | Copernicus EMS | planned | Activation-based products; licence/attribution review pending | emergency.copernicus.eu |

## 6. /api/demo — crisis-sandbox persistence

Serves `/demo`. Every record is SIMULATED: isolated `demo_events` table, `simulated = 1` on every row, session ids `sim_…`. The API machinery (validation, append-only hash chain, integrity verification) is real.

**POST /api/demo**

- Same 415 (JSON-only) and 413 gates, with `MAX_BYTES = 64 * 1024`.
- Body is a zod discriminated union:

```ts
{ action: "bootstrap" }
{ action: "append", sessionId: /^sim_[a-z0-9-]{10,64}$/, events: [Event] }   // 1..40 events (MAX_BATCH = 40)

Event = {
  step:    int 1..13,
  kind:    /^[a-z][a-z0-9_-]{2,31}$/,        // "short lowercase token"
  payload: string ≤ 4096 chars, must parse as JSON
}
```

- Validation failure: `400 { "ok": false, "error": "Invalid request", "detail": "<first zod issue or 'malformed JSON'>" }`.
- `bootstrap` → `200 { "ok": true, "sessionId": "sim_<uuid>" }` (nothing persisted).
- `append` → each event is chained in sequence: `hash = sha256(prevHash | seq | kind | payload)` with genesis `prev_hash` rendered as 64 zeros; server assigns `seq` per session; ids are `dev_<uuid>`. Response `200 { "ok": true, "events": [DemoEvent…] }` with full chain fields.
- Storage failure: `503 { "ok": false, "error": "Sandbox storage unavailable" }` (internal detail logged server-side, never returned).

**GET /api/demo?session=sim_…**

- Session id regex-enforced; invalid → `400 { "ok": false, "error": "Invalid session id" }`.
- Returns `{ "ok": true, "events": [DemoEvent…] }` ordered by `seq ASC`.
- `&verify=1` adds `"verification": { "events": <n>, "intact": <bool>, "brokenAtSeq": <seq|null> }` — the server re-walks the chain and recomputes every hash.

**DELETE /api/demo?session=sim_…**

- Removes exactly that session; returns `{ "ok": true, "removed": <rowsAffected> }`. Sandbox reset control.

**DemoEvent shape:**

```json
{
  "id": "dev_<uuid>",
  "sessionId": "sim_<uuid>",
  "seq": 4,
  "step": 4,
  "kind": "registration",
  "payload": "{\"householdId\":\"HH-001\",\"members\":6}",
  "prevHash": "<64-hex or null>",
  "hash": "<64-hex>",
  "createdAt": "<ISO 8601>"
}
```

Browser-verified 2026-11-16: full 13-step walkthrough appended 13 events; `verify=1` returned `intact: true`.

---

## Planned endpoints (PLANNED — none of this exists)

The following are named in the strategy docs and 380-task roadmap as future platform surfaces. **No code, schema or route exists for any of them today.** They are listed only so the API surface's future direction is traceable:

- Authentication/session endpoints (passkeys/WebAuthn-first, Argon2id fallback, MFA, revocation) — ADR-004, workstream 4.
- Org/workspace/project graph CRUD with server-side RBAC+ABAC enforcement — `02-MASTER-ARCHITECTURE.md`, HOS-035/036 (both Not started).
- Event-core push/pull sync endpoints with cursors, idempotency and resumability — HOS-039 (Not started), ADR-002.
- Module APIs: field/beneficiary, grants, ledger, supply, MEAL, protect (isolation domain) — Phase 2–4 workstreams.
- Interop emitters/adapters: IATI XML, HXL datasets, HDX publication, ODK/Kobo, DHIS2 Web API — ADR-005, workstream 10.
- Disaster-intelligence expansion: ReliefWeb v2 (blocked on approved appname), GDACS, FIRMS, Copernicus EMS — see `INTEGRATION-REGISTER.md`.

Until such an endpoint appears in `src/app/api/`, treat it as fiction.
