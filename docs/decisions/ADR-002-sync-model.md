# ADR-002 — Hybrid offline synchronization model
**Status:** Accepted with Phase 1 spike gate · **Date:** 2026-11-15
**Context:** Field operations must run fully offline (directive Pillar A). CRDTs merge documents but cannot resolve relational constraints (budget vs allocation, stock-vs-demand). Claiming CRDT guarantees the data model cannot deliver violates the honesty doctrine.
**Decision:** Two sync classes: (1) document-class entities (forms, case narratives, notes) merge via CRDT (Automerge/Yjs family, final library chosen in spike); (2) constrained entities (ledger, stock, authorization) use deterministic last-writer-wins + server-side reconciliation, with rejected offline events converted to auditable compensating events — financial history is never silently edited.
**Consequences:** More surface area than "CRDT everywhere", but correct by construction where money and lives are involved.
