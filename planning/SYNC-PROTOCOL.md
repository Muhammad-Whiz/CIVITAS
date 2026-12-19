# Humanity OS — Sync Protocol

**Updated 2026-11-16.**

**Honest status: everything in this document is designed direction. Nothing about offline synchronization is implemented.** No offline-capable code exists anywhere in either project. This page exists so the design intent is traceable and so no one mistakes the sandbox for a sync engine.

## 1. What exists today (the complete list)

| Capability | Status |
|---|---|
| Offline-first research (ODK/Kobo/CommCare patterns, browser storage limits, sync precedents) | Done — `docs/research/OFFLINE-FIRST-RESEARCH.md` (Phase Zero) |
| Sync-model architecture decision (ADR-002) | Accepted as design |
| Database-topology decision incl. local stores and Turso spike gate (ADR-003) | Accepted as design |
| IndexedDB / SQLite-WASM / OPFS local persistence | **Not implemented** |
| Local event queue, retry, resumable push | **Not implemented** |
| Sync endpoints (push/pull, cursors, idempotency) | **Not implemented** |
| CRDT document merge | **Not implemented** |
| Conflict reconciliation for constrained entities | **Not implemented** |
| Media upload pipeline (resumable, checksummed) | **Not implemented** |

The MVP definition (`docs/strategy/03-MVP-DEFINITION.md`) makes offline persistence + resumable sync an explicit MVP requirement with an acceptance scenario (airplane-mode → restart → sync → reconcile). That scenario has never been run because the software does not exist.

## 2. Designed direction (ADR-002 — the only authority)

ADR-002 ("Hybrid offline synchronization model", accepted with a Phase 1 spike gate) defines two sync classes, deliberately not one:

1. **Document-class entities** — forms, case narratives, notes — merge via CRDT (Automerge/Yjs family; final library to be chosen in a Phase 1 spike). CRDTs converge documents; they cannot resolve relational constraints.
2. **Constrained entities** — ledger/financial events, stock, authorization — use deterministic last-writer-wins **plus server-side reconciliation**. Offline events that the server rejects are converted into **auditable compensating events**; financial history is never silently edited.

Rationale recorded in the ADR: claiming CRDT guarantees the data model cannot deliver would violate the no-fabrication doctrine. The cost is more surface area; the benefit is correctness where money and lives are involved.

Supporting design decisions:

- **ADR-003:** Postgres is the intended system of record; Turso/libSQL is a *candidate* edge-sync store for field replicas, gated by a Phase 1 Go/No-Go spike; IndexedDB (+ optional SQLite-WASM/OPFS) is the intended browser-local store; the Turso rejection path (managed Postgres + custom sync endpoint) is pre-planned so a spike failure forces no re-architecture.
- **Master architecture key flow:** offline form → local event → queued → resumable push → server validation → ledger event → dashboards/MEAL update.
- **Roadmap homes:** the sync protocol design task (HOS-039), event-ledger schema (HOS-034), media pipeline (HOS-040), and the workstream-5 spike cluster are all **Not started**.

## 3. What the crisis sandbox is — and is not

The `/demo` sandbox demonstrates **one half of the event-core idea, online only**: an append-only, SHA-256 hash-chained event ledger (`demo_events`, `simulated = 1`) with server-assigned sequences, integrity re-verification (`GET ?verify=1`), and compensating-style append semantics. Verified end-to-end 2026-11-16: 13 events, chain intact.

It is **not**:

- not offline — every write is a live HTTP call to `/api/demo`;
- not a sync engine — no local queue, no cursor, no idempotency keys, no client/server reconciliation;
- not production data — isolated `sim_…` namespace, fictional content.

What it does legitimately preview: the append-only integrity pattern that production constrained-class events are designed around.

## 4. Design questions the future protocol must answer (open)

These are recorded so the Phase 1 spike has a checklist. None has been answered in code:

1. Cursor and checkpoint format for event push/pull; at-least-once vs exactly-once delivery per class.
2. Idempotency key scheme for retried appends (client event ids vs server-assigned seq).
3. Reconciliation rules per constrained entity: acceptance order, rejection → compensating-event shape, user-visible outcomes.
4. CRDT library choice (Automerge vs Yjs family) and its payload/derivation cost on low-end devices.
5. Local store choice per device class (IndexedDB alone vs SQLite-WASM/OPFS) and storage-quota failure behavior.
6. Resumable media upload protocol and checksum verification.
7. Clock skew and last-writer-wins determinism (server-authoritative timestamps vs hybrid logical clocks).
8. Session/device revocation interacting with queued-but-unpushed local events (a queued event may outlive its authorization).

## 5. Honesty guardrails for this document

- Until a queue exists in `src/` or `humaneos-site/src/`, the phrase "offline-capable" must not appear in any Humanity OS material except as a stated goal.
- Any demo of sync behavior before implementation must carry the same SIM watermarking discipline as the crisis sandbox (ADR-006).
- Progress against this design is tracked only in the 380-task roadmap (workstreams 5 and 6); this document never marks a task complete.
