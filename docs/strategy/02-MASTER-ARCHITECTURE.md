# Humanity OS — Master Architecture (proposed, Phase Zero)
**Status: PROPOSED — nothing below is built software; this is the design baseline for Phase 1.**

## Layer map
```
┌───────────────────────────────────────────────────────────────┐
│ PRESENTATION  Public site (static) · App PWA · Field clients  │
│               MapLibre maps · low-literacy UI modes           │
├───────────────────────────────────────────────────────────────┤
│ APPLICATION   Org/workspace/project graph · RBAC+ABAC engine  │
│               Approval workflows · notification fabric        │
├───────────────────────────────────────────────────────────────┤
│ MODULES       Field · ID · Protect · Grants · Ledger · Supply │
│               Pulse · People · Connect · Intelligence ·       │
│               Command · Protocol                              │
├───────────────────────────────────────────────────────────────┤
│ EVENT CORE    Append-only event ledger (hash-chained)         │
│               compensating-event corrections · audit stream   │
├───────────────────────────────────────────────────────────────┤
│ DATA          Postgres (record) · Turso/libSQL (edge sync,   │
│               gated) · IndexedDB/SQLite-WASM (local) ·        │
│               S3-compatible object storage (region-pinned)    │
├───────────────────────────────────────────────────────────────┤
│ SYNC          Event push/pull · CRDT (documents) · LWW +      │
│               reconciliation (ledger) · resumable media       │
├───────────────────────────────────────────────────────────────┤
│ INTEROP       IATI emit · HXL tags · HDX publish · ODK/Kobo   │
│               adapters · DHIS2 Web API · GeoJSON · OIDC       │
├───────────────────────────────────────────────────────────────┤
│ INTELLIGENCE  Disaster feeds (USGS/GDACS/ReliefWeb/FIRMS…),  │
│               feed-health registry · AI assist (provider-     │
│               abstracted, evidence-grounded, human-gated)     │
└───────────────────────────────────────────────────────────────┘
```

## Key flows
- **Field submission:** offline form → local event → queued → resumable push → server validation → ledger event → dashboards/MEAL update.
- **Money movement:** request → approval workflow → ledger event (hash-chained) → budget projection → donor report (IATI export path).
- **Protection case:** restricted-intake → isolation domain → caseworker-only access → supervised handover → audited access trail.
- **Crisis watch:** external feeds → source registry → freshness/status state → map + event panels (public layer sanitized).

## Tenancy model
Organizations → Workspaces → Country/Regional offices → Projects → Teams → Users. Every query org-scoped; tenant-isolation test suite mandatory (roadmap workstream 9/11).

## Environment strategy
Public site: fully static, Vercel edge. App: Vercel + managed Postgres in Phase Zero/1; single-tenant regional deployments from Phase 3; local-server profile Phase 5 (ADR-007).
