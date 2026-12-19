# Humanity OS — Data Classification

**Updated 2026-11-16.** Section 1 records the data classes **actually handled today**, grounded in the schema and API code. Section 2 records the **classification ladder for the future platform** — planned, labelled as such, not implemented.

## 1. Data handled today (complete inventory)

The current system stores exactly four kinds of data. Nothing else is collected, and no analytics/tracking identifiers are stored anywhere.

| Store | Fields | Classification | Notes |
|---|---|---|---|
| `messages` (contact enquiries) | name, email, subject (enum), body/message, source, created_at | **Personal** — volunteered business-development contact data | Written by `/api/contact`; no public read path; no admin surface exists |
| `signups` (early access) | name, email, org, role (enum), interest, source, created_at | **Personal** — volunteered interest-registration data | Written by `/api/access`; same posture |
| `status_events` (R&D changelog) | id, ts, scope, title, detail, status | **Public** — deliberately published changelog | Served by `/api/status` on both sites; content is project-status prose |
| `demo_events` (crisis sandbox) | session_id (`sim_…`), seq, step, kind, payload (JSON ≤4096 chars), prev_hash, hash, `simulated = 1` | **Fictional / simulated** — no real person, household, org or donor is represented | Isolated table; no production surface reads it; every row carries `simulated = 1` |

Data-subject posture for the two personal stores: the data subject is the person who submitted the form; purpose is responding to partnership/pilot/early-access interest; volume is inherently small (hand-entered form submissions); retention is **undefined** — no retention schedule, deletion workflow, or privacy policy page exists yet (roadmap HOS-292/293/305, all Not started). This is an honest gap, not a compliance claim.

External data handled transiently (never stored): USGS earthquake records and NASA EONET events pass through `/api/feeds` with an in-instance memory cache (TTL 300 s / 900 s) and are classified **Public** (U.S. Government work / NASA open data per the in-code license fields).

## 2. Planned classification ladder (designed only — nothing enforces this yet)

The five-tier ladder below is the design baseline for the platform, drawn from `docs/research/SECURITY-THREAT-MODEL.md` (protection-data isolation, data-minimization intent), ADR-004 and ADR-006. **There is no field-level classification code, no policy engine, and no enforcement of any tier today.**

| Tier | Definition | Examples (platform future) | Intended handling rules (design) |
|---|---|---|---|
| **Public** | Safe to publish unconditionally | Changelog, public crisis-feed items, sanitized public map layer, protocol docs | No restriction; source attribution + freshness required for external data (ADR-006) |
| **Operational** | Internal program data with no direct personal exposure | Inventory levels, procurement requests, budget codes, warehouse locations (facility-level) | Org-scoped access; org-internal visibility only |
| **Personal** | Identifies or is linkable to an identifiable person | Beneficiary registration records, household composition, staff records, today's contact rows | Tenant-scoped, role-gated access; consent capture and revocation propagation (HOS-037/274); minimization defaults (HOS-273) |
| **Sensitive** | Personal data whose disclosure causes serious harm | Health attributes, vulnerability scores, displacement status, exact beneficiary coordinates | Stricter role gating; aggregation thresholds for location; field-level sensitivity classification (threat class 12); audited reads |
| **Protection-grade** | Records whose exposure can endanger life or liberty | GBV case notes, child-protection cases, survivor identity, political-vulnerability data | Isolation domain: separate encryption domain, caseworker-only roles, supervisory handovers, pseudonymization at rest, no bulk export, dedicated audit stream, no AI processing without explicit policy |

### The anchor rule

The acceptance criterion for the permission model (HOS-036, Not started) is stated verbatim in the threat model: **"A warehouse administrator must never read GBV notes."** In ladder terms: a user cleared for *Operational* tier data is structurally denied *Protection-grade* data — enforced by construction (query scoping + ABAC) and proven by negative-permission tests (HOS-271), not by UI hiding.

### Additional design rules attached to the ladder

- Public layers derived from sensitive data (e.g., crisis maps) must be **sanitized by construction** — exact beneficiary coordinates are restricted at the schema/query level (HOS-045, Not started).
- Every field carries a classification at design time; default views exclude sensitive fields (data-minimization engine, HOS-273).
- Simulated data is permanently and visibly watermarked and lives in isolated namespaces (ADR-006) — implemented today only for `demo_events`.
- Retention, erasure, portability and offboarding flows are tier-aware (HOS-292–295) — none built.

## 3. Honesty guardrails

- No page of this project may claim "GDPR-compliant" or "classified data handling" until the ladder is enforced in code and reviewed (HOS-305 ties the public privacy page to *actual* behavior, counsel-reviewed).
- Until field-level classification exists, the only true statement is Section 1: the system holds volunteered contact rows, a public changelog, and fictional sandbox events.
