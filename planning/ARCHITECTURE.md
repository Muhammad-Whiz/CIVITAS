# Humanity OS — Architecture

**Updated 2026-11-16.** This document has two strictly separated halves:

- **Part A — What is actually running today.** Every claim traces to a source file in this repository or a browser-verified observation recorded 2026-11-16.
- **Part B — Designed target architecture.** Restated from `docs/strategy/02-MASTER-ARCHITECTURE.md` and ADR-001…007. **This half is designed, not built.** Nothing in Part B may be quoted as an implemented capability.

---

## Part A — Actual current architecture

### A.1 Components that exist

| Component | Location | What it is |
|---|---|---|
| Humanity OS public site | `humaneos-site/` — Next.js 16 (App Router), TypeScript, Tailwind 4, React 19, zod 4, @libsql/client | 22 public routes, 6 API routes, static-first presentation |
| MuhammadWhiz portfolio | repo root — Next.js 16 | Portfolio site; shares the same program database |
| Shared program database | `src/lib/turso.ts` (portfolio) + `humaneos-site/src/lib/turso.ts` (site) | ONE Turso/libSQL store in production; local libSQL file fallback in development |
| Crisis-feed pipeline | `humaneos-site/src/lib/feeds.ts` | Live fetch → normalize → instance-memory cache → per-feed health |
| Crisis sandbox | `humaneos-site/src/app/(public)/demo/page.tsx` + `/api/demo` | 13-step simulated walkthrough on a hash-chained event ledger |

### A.2 Request topology (current)

```
Browser
  │
  ├─ static/ISR pages ──► Next.js 16 (humaneos.vercel.app project; still serving
  │                        the PREVIOUS build in production — see A.6)
  │
  └─ /api/* ──► Next.js Node runtime routes (force-dynamic)
                  │
                  ├─ /api/health   → liveness only, no DB
                  ├─ /api/status   → sharedDb() ─┐
                  ├─ /api/contact → sharedDb() ─┤
                  ├─ /api/access  → sharedDb() ─┤
                  ├─ /api/demo    → sharedDb() ─┤
                  │                               │
                  └─ /api/feeds   → feeds.ts ────┼─► USGS (HTTPS, keyless, 12s timeout)
                          (no DB)                └─► NASA EONET (HTTPS, keyless, 12s timeout)
                                                  cache: per-instance Map, TTL 5min/15min
```

- `sharedDb()` (`humaneos-site/src/lib/turso.ts`): if `TURSO_DATABASE_URL` is set, a Turso cloud client is created with `TURSO_AUTH_TOKEN`; otherwise the client falls back to a local libSQL file (`db/humaneos-shared.db` on the site, `db/whiz-shared.db` on the portfolio; directories created on demand). This is why development works with zero credentials and why the local path is built through env-var indirection (`TURSO_LOCAL_DIR`, `TURSO_LOCAL_NAME`) to avoid Next.js output-file-tracing failures.
- Schema boot is lazy and idempotent (`ensureSchema()`), run once per serverless instance; failures reset the cached promise so the next request retries.
- The portfolio (`src/lib/turso.ts`) uses the **same two env vars** and the same table set (minus `demo_events`), so both sites write to one store in production.

### A.3 Data flow: forms

`POST /api/contact` and `POST /api/access`: content-type gate (415) → 20 KB byte cap (413) → JSON parse (400) → honeypot check (`organization_website` non-empty ⇒ silent `{ok:true, stored:true}` before any storage) → zod validation (400) → insert into `messages` / `signups` with `source = "humanity-os"`. Storage failure returns `{ok:true, stored:false}` — the UI stays honest, internals never leak. Browser-verified end-to-end on 2026-11-16: portfolio contact row `source=muhammadwhiz`, humaneos access + contact rows `source=humanity-os`, all persisted to the shared store.

### A.4 Data flow: crisis feeds

`GET /api/feeds` → `getFeedStatuses()` in `feeds.ts`:
- Fetches USGS M2.5+ past-day GeoJSON and NASA EONET v3 open events in parallel (12 s timeout, `cache: "no-store"`).
- Normalizes to `FeedItem` (id, title, kind, place, time, canonical source `url`, lat/lon, extra), newest-first, capped at 25 items per feed. Provider records are never generated, altered or extrapolated; every item links to its canonical source.
- Per-feed cache semantics: fresh hit ⇒ `live`; fetch error with a stale entry ⇒ `cached` + explicit note ("verify at source before operational use"); fetch error with no cache ⇒ `unavailable` + note that no simulated substitute is provided.
- A 6-row integration registry (`getIntegrationRegistry()`) travels with every response: USGS `live`, EONET `live`, ReliefWeb `configuration-required` (v1 retired HTTP 410; v2 needs an approved appname), GDACS `planned` (REST endpoints returned 404 at integration time), FIRMS `planned` (licence review pending), Copernicus EMS `planned` (licence review pending).
- Homepage crisis-preview section: server-rendered ISR (300 s) reading the same pipeline.

### A.5 Data flow: crisis sandbox

`/demo` (13-step walkthrough: incident → org → assessment → registration → vulnerability scoring → stock → procurement evaluated → distribution plan → deliveries → feedback + closed-loop resolution → indicators → donor report → verifiable audit trail) → `/api/demo`:
- `POST bootstrap` mints `sim_<uuid>` session ids; `POST append` writes events in sequence with SHA-256 hash chaining (`hash = sha256(prevHash|seq|kind|payload)`, genesis = 64 zeros); `GET ?session=…&verify=1` re-walks the chain; `DELETE ?session=…` resets.
- Every row lands in the isolated `demo_events` table with `simulated = 1`; ids are `sim_…` (sessions) and `dev_…` (events). **No production surface reads `demo_events`.**
- All data is fictional and watermarked SIM; the machinery (persistence, sequencing, derivation, chain verification) is real. Verified end-to-end on 2026-11-16: 13 events appended, chain intact.

### A.6 Deployment state (honest)

- **Blocker:** this sandbox has no Vercel auth (`vercel whoami` → Logged out; no `VERCEL_TOKEN`) and the Turso CLI is logged out.
- A temporary-deploy build proof exists (`vercel deploy --temporary`); `deploy.sh` and `docs/DEPLOYMENT.md` encode the full runbook.
- The production alias `https://humaneos.vercel.app` currently serves the **previous** build (7 routes; no feeds/sandbox/audience pages; `/demo` and `/app` are from the old build). The current 22-route build is build-proven but **not aliased to production**.
- Production DB creation (`turso db create`) and seeding (`bun run turso:init`) are pending credentials.

### A.7 What does NOT exist (verified absence)

Authentication/identity; organizations/workspaces/roles/projects; operational modules (beneficiary/household records, assessments, inventory, procurement, grants, expenses, approvals, incidents); offline field client (no IndexedDB/SQLite-WASM queues, no sync protocol, no CRDT code — research only); map-based crisis pages; AI assistance; desktop clients; a security test program. These are Phase 3/4/5/7 roadmap work, not omissions.

---

## Part B — Designed target architecture (designed, not built)

Restated from `docs/strategy/02-MASTER-ARCHITECTURE.md` (status: PROPOSED) and ADR-001…007. **No layer below exists as software today except where Part A already contradicts/extends it.**

### B.1 Layer map (target)

```
PRESENTATION   Public site (static) · App PWA · Field clients
               MapLibre maps · low-literacy UI modes
APPLICATION    Org/workspace/project graph · RBAC+ABAC engine
               Approval workflows · notification fabric
MODULES        Field · ID · Protect · Grants · Ledger · Supply
               Pulse · People · Connect · Intelligence ·
               Command · Protocol
EVENT CORE     Append-only event ledger (hash-chained)
               compensating-event corrections · audit stream
DATA           Postgres (record) · Turso/libSQL (edge sync, gated)
               IndexedDB/SQLite-WASM (local) · S3 object storage
SYNC           Event push/pull · CRDT (documents) · LWW +
               reconciliation (ledger) · resumable media
INTEROP        IATI emit · HXL tags · HDX publish · ODK/Kobo
               adapters · DHIS2 Web API · GeoJSON · OIDC
INTELLIGENCE   Disaster feeds (USGS/GDACS/ReliefWeb/FIRMS…),
               feed-health registry · AI assist (provider-abstracted,
               evidence-grounded, human-gated)
```

### B.2 Designed flows

- **Field submission:** offline form → local event → queued → resumable push → server validation → ledger event → dashboards/MEAL update.
- **Money movement:** request → approval workflow → ledger event (hash-chained) → budget projection → donor report (IATI export path).
- **Protection case:** restricted-intake → isolation domain → caseworker-only access → supervised handover → audited access trail.
- **Crisis watch:** external feeds → source registry → freshness/status state → map + event panels (public layer sanitized).

Only the last flow has a real preview slice today (Part A.4), and even that preview lacks the map panel.

### B.3 Tenancy (designed)

Organizations → Workspaces → Country/Regional offices → Projects → Teams → Users. Every query org-scoped; a tenant-isolation test suite is mandatory (roadmap workstreams 9/11). Nothing of this graph exists in code today.

### B.4 Governing ADRs (accepted as design; not implemented)

| ADR | Decision (design) | Built? |
|---|---|---|
| ADR-001 stack | Next.js/TS/Tailwind front; Postgres system of record; S3 object storage; server routes, no microservices | Front-end stack matches reality; Postgres/S3 not provisioned |
| ADR-002 sync | Document-class CRDT merge; constrained-class LWW + server reconciliation + compensating events | Not built (see `SYNC-PROTOCOL.md`) |
| ADR-003 data topology | Postgres record; Turso edge candidate gated by a Phase 1 spike; IndexedDB/OPFS local; object storage | Only the Turso/store layer of the public site exists (no Postgres, no replicas) |
| ADR-004 identity | Passkeys/WebAuthn-first, Argon2id fallback, MFA-ready, server-side revocation; org-scoped RBAC+ABAC; protection isolation domain | Not built — no auth exists at all |
| ADR-005 interop | IATI emit, HXL tags, HDX publish, ODK/Kobo/DHIS2 adapters, public schemas, integration status registry | Status-registry pattern is real (feeds.ts); no adapter exists |
| ADR-006 no-fabrication | Never display invented data; source attribution + freshness; SIM watermarking; demo isolation; certifications never claimed | **Enforced in the shipped site** (feeds health, SIM watermarking, honest status labels) |
| ADR-007 sovereignty | Vercel edge-only in Phase Zero; portable data plane; org-held keys and air-gap only after tested builds exist | Matches current single-Vercel reality; portability not built |

### B.5 Relationship between A and B

The current build is a deliberate Phase-Zero-plus slice: a real public presence, real intake/store paths, real feed machinery, and a real append-only event-ledger demonstration — all on honest, clearly-labelled data. The target architecture (event core, tenancy, sync, modules) is the design baseline those slices were chosen to preview. The gap between Part A and Part B is precisely what the 380-task roadmap tracks.
