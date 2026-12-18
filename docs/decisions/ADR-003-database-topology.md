# ADR-003 — Database topology
**Status:** Accepted · **Date:** 2026-11-15
**Context:** Cloud-connected, local-first, sovereign-capable (directive Part 12).
**Decision:** Postgres (managed) = system of record. Turso/libSQL = candidate edge-sync store for field replicas, gated by a Phase 1 Go/No-Go spike on sync maturity. IndexedDB (+ optional SQLite WASM/OPFS) = browser-local persistence. Object storage = media/evidence with signed URLs and region-selectable buckets.
**Consequences:** Turso rejection path is pre-planned (managed Postgres + custom sync endpoint) so no architecture rework if the spike fails.
