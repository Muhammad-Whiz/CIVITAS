# Humanity OS — Planning Document Index

**Updated 2026-11-16.** This directory is the canonical home of Humanity OS planning and reference documentation. Every document here obeys the project's prime directive: **radical honesty**. Anything that exists is described as it actually behaves (with file references); anything that does not exist is labelled **designed, not built**, **planned**, or **not verified**. Nothing in this directory is a status claim about software that has not been built.

Related canonical sources (outside this directory):

| Source | Role |
|---|---|
| `docs/strategy/01-PRODUCT-VISION.md` … `04-PRODUCT-ROADMAP-PHASES.md` | Vision, architecture baseline, MVP definition, phase narrative |
| `docs/decisions/ADR-001` … `ADR-007` | Accepted architecture decisions |
| `docs/research/` (12 files) + `docs/research/RESEARCH-SOURCES.md` | Phase Zero research corpus with per-source verification legend |
| `planning/HUMANITY-OS-380-TASK-MASTER-ROADMAP.md` | The 380-task execution roadmap (do not edit statuses casually; see its status policy) |
| `docs/DEPLOYMENT.md` + `deploy.sh` | The deploy runbook this directory expands |

## Document index

| Document | Purpose | Status |
|---|---|---|
| `IMPLEMENTATION-STATUS.md` | The honest status ledger: what surface exists, what evidence backs it, overall progress. | Existing — updated 2026-11-16 |
| `HUMANITY-OS-380-TASK-MASTER-ROADMAP.md` | 380 individually numbered tasks across 12 workstreams with honest statuses. Source of truth for task state. | Existing (2026-11-15) — statuses unchanged since close of Phase Zero |
| `PRODUCT-ROADMAP.md` | One-page narrative pointer to the canonical phase narrative and task roadmap. | Existing |
| `REQUIREMENT-TRACEABILITY-MATRIX.md` | Domain-level mapping of the directive's 100 problems, 100 gaps and 100 capabilities to workstreams and task IDs. | Existing |
| `ARCHITECTURE.md` | How the system actually works today (site, APIs, shared DB, feeds pipeline, sandbox ledger, portfolio relationship) versus the designed target architecture from `02-MASTER-ARCHITECTURE.md` + ADRs. | Existing (2026-11-16) |
| `DATABASE-SCHEMA.md` | Exact current schema of the 4 shared libSQL tables, sandbox isolation rules, and the planned production schema direction (designed only). | Existing (2026-11-16) |
| `API-REFERENCE.md` | The 6 real HTTP endpoints documented exactly as the code behaves, plus a clearly separated planned-endpoints section. | Existing (2026-11-16) |
| `SYNC-PROTOCOL.md` | The designed offline sync direction (ADR-002) and the honest statement of what exists today (nothing offline-capable). | Existing (2026-11-16) |
| `SECURITY-ARCHITECTURE.md` | Implemented protections today versus the planned control set (Part 13 / workstream 9) — two separated sections. | Existing (2026-11-16) |
| `DATA-CLASSIFICATION.md` | Data classes actually handled today and the planned five-tier classification ladder for the platform. | Existing (2026-11-16) |
| `DEPLOYMENT-GUIDE.md` | The real deploy runbook: Vercel auth, Turso creation, env vars, seed, deploy, and the 16-step post-deploy verification checklist; current blocker stated. | Existing (2026-11-16) |
| `INTEGRATION-REGISTER.md` | Per-integration registry (provider, doc URL, auth, credentials, status, limitations, freshness, fallback) grounded in observed results; un-investigated fields marked honestly. | Existing (2026-11-16) |
| `TESTING-STRATEGY.md` | What is actually tested today (manual E2E, API contract checks, tsc, build proofs) versus the Phase 7 planned program — all not-yet-automated. | Existing (2026-11-16) |
| `RISK-REGISTER.md` | Top risks with honest status and mitigation direction (deploy blocker, bus factor, shared-DB dependency, feed drift, scope, no test suite, no revenue). | Existing (2026-11-16) |
| `audits/HUMANITY-OS-COMPREHENSIVE-AUDIT.md` | The 14-section comprehensive audit (architecture, inventory, routes, features, integrations, security, measured-only performance, deployment blocker, 380-task progress, weighted completion, remaining work, priorities, honesty statement). | Existing (2026-11-16) |

## Maintenance rules

1. **No status inflation.** A document may say "designed" or "planned"; only `IMPLEMENTATION-STATUS.md` carries progress claims, and only with evidence.
2. **Traceability.** Every factual claim in these documents traces to a file in the repository or to a browser-verified observation recorded on 2026-11-16. Anything else is marked `not verified`.
3. **Roadmap discipline.** The 380-task roadmap is the only place task status lives. Planning documents describe reality; they never grant completions.
4. **No fabricated metrics.** Performance, cost and test-coverage numbers are written only where actually measured; otherwise "not measured".
