# Humanity OS — Technology Research
**Phase Zero · 2026-11-15**

## 1. The Turso/SQLite/CRDT/browser-stack compatibility question
The original directive explicitly asks whether "Turso, SQLite, CRDTs, browser storage, cloud synchronization and peer-to-peer networking can work together reliably." Findings:

- **Turso/libSQL** (docs.turso.tech, REACH-VERIFIED): Turso is managed libSQL (SQLite-compatible) with embedded replicas and a sync capability in development/preview per published docs (WORKING-KNOWLEDGE for exact maturity — their changelog is the source of truth; do NOT claim production-ready sync without testing). Verdict: viable *cloud* store for field-synced SQLite replicas; treat Turso server-side sync maturity as a Phase 1 spike with a Go/No-Go gate.
- **SQLite in browser (WASM)**: sql.js / SQLite WASM (official SQLite project supports WASM with OPFS persistence in modern Chromium/Firefox/Safari 16.4+ — WORKING-KNOWLEDGE, test matrix required). OPFS quota behavior varies; Safari limits and iOS eviction under storage pressure are documented risks in PWA literature (WORKING-KNOWLEDGE).
- **IndexedDB baseline**: universally available; slow for relational queries; fine as durable key-value + document store with a sync engine on top.
- **CRDT**: Automerge 3 / Yjs are the two mature JS CRDT document libraries (WORKING-KNOWLEDGE). Loro is promising but younger. CRDTs solve *document/record-level merge*, not *relational constraint violations* (e.g., two offline editors spending the same budget line). Verdict: use CRDT for document-ish entities (forms, notes, case narrative), use deterministic LWW + server reconciliation for constrained ledger entities — NOT CRDT everywhere. This is a documented design decision (ADR-002), avoiding the trap of claiming "CRDT guarantees" the data model cannot deliver.
- **Peer-to-peer mesh**: WebRTC works browser-to-browser with signaling; BLE/NFC mesh needs native apps (Tauri/React Native phase). Mesh sync is feasible but is Phase 5+ research, not a Phase Zero promise.

## 2. Stack evaluation (frontend)
- Next.js 16 + React 19 + TypeScript: matches the founder's existing production stack (this portfolio and prior deployments), App Router, static generation for public pages, server routes for APIs. Strong fit.
- Tailwind CSS 4: token-based design system, small CSS payload.
- PWA: service workers via next-pwa-class patterns or hand-rolled; needs a dedicated workbox spike in Phase 1 (risk: stale caches on humanitarian content).
- Map stack: MapLibre GL JS (OSS, Mapbox-compatible style spec) + OSM raster/vector tiles (WORKING-KNOWLEDGE on tile licensing: OSM data is ODbL; tile usage policies apply). MapLibre over Leaflet for vector styling and performance; both MIT/BSD-family licensed.

## 3. Stack evaluation (backend/data)
- **PostgreSQL (managed, e.g., Neon/Supabase/RDS)**: system of record for organizational, financial, grant, identity data. Row-level security available (Supabase) but we will implement tenant isolation at the application layer + verified RLS (defense in depth).
- **Turso/libSQL**: edge-replicated store for field sync endpoints (per above).
- **Object storage**: S3-compatible (R2/S3/Spaces) for media/evidence with signed URLs; jurisdiction-selectable buckets for residency.
- **Event store**: append-only `events` table in Postgres with hash chaining (integrity verification) — no exotic event-store product required at MVP scale.
- **Background jobs**: lightweight queue (pg-boss on Postgres — WORKING-KNOWLEDGE, mature library) over introducing Kafka/K8s at this scale.

## 4. Stack evaluation (security)
- Argon2id password hashing (OWASP-recommended parameters — WORKING-KNOWLEDGE: m=19MiB+, t=2, p=1 baseline), WebAuthn/passkeys for staff MFA, short-lived JWTs + refresh rotation with server-side revocation list, RBAC+ABAC enforcement server-side on every request path, CSP/HSTS secure headers, dependency scanning (GitHub Dependabot + audit), secrets via Vercel env / encrypted CI.

## 5. Hosting economics (indicative, Phase-Zero estimates)
- Vercel Hobby/Pro for the public site + app front: $0–20/mo initial.
- Managed Postgres: $0–25/mo initial scale; growing with org count.
- Turso free tier for sync experiments; paid at volume.
- Object storage: <$5/mo initial.
- **Honest note**: these are 2026 list-price-scale estimates from public pricing pages (WORKING-KNOWLEDGE, not re-verified this session); a cost model spreadsheet is a Phase 1 task (HOS-3xx).
- Cost sensitivity: humanitarian deployments multiply by *org*, not user, for the free tier — the Free Community Core (directive pricing model) is a product decision with real infra cost per org; cap and meter it explicitly.

## 6. Explicit non-goals for Phase Zero
No Kubernetes, no Kafka, no microservices split, no blockchainanything, no biometric SDK commitments (hardware-dependent; legal gating), no mobile-native commitments (desktop apps are Part 15 second-phase with Tauri as lead candidate — WORKING-KNOWLEDGE, evaluate Electron/Tauri properly in Phase 5).
