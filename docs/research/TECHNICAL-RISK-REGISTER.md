# Humanity OS — Technical Risk Register (Phase Zero)
**Scale: L likelihood / I impact (1–3). Review cadence: each phase gate.**

| ID | Risk | L | I | Mitigation | Owner |
|---|---|---|---|---|---|
| R-01 | Turso/libSQL sync maturity insufficient for field replicas | 2 | 3 | Phase 1 spike + Go/No-Go; fallback: managed Postgres + custom sync endpoint | Eng |
| R-02 | iOS storage eviction destroys offline field data | 2 | 3 | Export safety valve, "data at risk" indicator, native shell in Phase 5 | Eng |
| R-03 | CRDT/ledger conflict model produces wrong financial merges | 2 | 3 | Hybrid ADR-002; compensating-event corrections; extensive sync test suite | Eng |
| R-04 | Scope explosion across 12 modules kills delivery | 3 | 3 | MVP definition (strategy docs), phase gates, 380-task roadmap discipline | Product |
| R-05 | Fabricated-data accidental display (integration bug renders demo as live) | 2 | 3 | Feed-status doctrine, SIMULATED watermarking, integration tests on every feed | Eng |
| R-06 | Sensitive protection data leakage via misconfigured roles | 2 | 3 | Separate encryption domain, tenant-isolation test suite, audit on sensitive reads | Security |
| R-07 | Hostile-regime seizure of managed-cloud data | 1 | 3 | Sovereignty ladder, org-held keys (research), residency options | Security |
| R-08 | Free Community Core infra cost blowout | 2 | 2 | Org caps, metering, cost model task | Product |
| R-09 | Solo-developer bottleneck (founder-built) | 3 | 2 | Documentation discipline, roadmap handoff, contributor onboarding docs | Founder |
| R-10 | GDPR/national-law noncompliance by design oversight | 2 | 3 | ICRC handbook review, DPIA template task, legal counsel before pilots | Legal |
| R-11 | Browser PWA limits (background sync unsupported on iOS) | 3 | 2 | UX designed for open-time sync; documented expectations | Eng |
| R-12 | External API drift (USGS/GDACS/DHIS2) breaks feeds | 2 | 1 | Feed-health registry, version pinning, DEGRADED states | Eng |
| R-13 | Vendor lock-in criticism (Vercel) undermines sovereignty story | 2 | 2 | ADR-007 data-plane portability; open protocol | Eng |
| R-14 | Trust gap: site over-promises capabilities | 2 | 3 | Honest-status review on every page; status chips on all module copy | Product |
| R-15 | Accessibility failure for low-literacy field users | 2 | 3 | WCAG 2.2 AA target, low-literacy UI research tasks | Design |
