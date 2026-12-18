# Humanity OS — Architecture Decision Records (summary index)
Full ADRs live in `/docs/decisions/`. This file satisfies the original directive's `/research/` manifest with a stable pointer.

| ADR | Decision (summary) | Status |
|---|---|---|
| ADR-001 | Next.js 16 + TypeScript + Tailwind 4 front; server routes over separate microservices at MVP scale | Accepted |
| ADR-002 | Hybrid sync: CRDT for documents, LWW+server reconciliation for constrained ledger entities | Accepted (spike gate in Phase 1) |
| ADR-003 | Postgres as system of record; Turso/libSQL evaluated for edge sync; IndexedDB local persistence | Accepted with Phase 1 Go/No-Go on Turso sync maturity |
| ADR-004 | Passkeys-first staff auth, org-scoped RBAC+ABAC enforced server-side | Accepted |
| ADR-005 | Interoperability by default: emit IATI/HXL, respect ODK/DHIS2/HDX | Accepted |
| ADR-006 | No-fabrication data doctrine: feed statuses, SIMULATED watermarking | Accepted (product-wide rule) |
| ADR-007 | Sovereignty ladder: Vercel = app edge only; data plane migratable, self-host path planned | Accepted |
