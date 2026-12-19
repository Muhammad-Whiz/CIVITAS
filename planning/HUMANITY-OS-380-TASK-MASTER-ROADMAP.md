# HUMANITY-OS-380-TASK-MASTER-ROADMAP
**Generated 2026-11-15 · Exactly 380 tasks · 12 workstreams · Source of truth: `docs/roadmap/HUMANITY-OS-380-TASKS.json`**

Every task carries: ID · title · description · deliverable · dependencies · priority · estimated complexity · acceptance criteria · test requirements · module/phase mapping · honest status.

Status counts: {"Completed \u2014 Phase Zero deliverable": 43, "Not started": 337}
**Status policy:** "Completed — Phase Zero deliverable" is used ONLY where the named deliverable exists on disk or a live URL (research docs, ADRs, architecture baseline, public site + deployment, portfolio integration, this roadmap). Nothing is marked complete merely because it was documented in prose; design tasks whose deliverable docs do not yet exist remain "Not started".

| # | Workstream | Tasks | Phase |
|---|---|---:|---|
| 1 | Research & humanitarian requirements | 25 | Phase 0-1 |
| 2 | Product architecture & technical design | 25 | Phase 0-1 |
| 3 | Brand, design system & public website | 30 | Phase 0-2 |
| 4 | Core platform & authentication | 35 | Phase 1-2 |
| 5 | Database, cloud & synchronization | 40 | Phase 1-2 |
| 6 | Field operations & beneficiary management | 40 | Phase 2-3 |
| 7 | Finance, grants & supply chain | 35 | Phase 2-4 |
| 8 | MEAL, GIS & disaster intelligence | 35 | Phase 2-4 |
| 9 | Security, privacy & compliance | 40 | Phase 1-4 |
| 10 | Interoperability, AI & developer ecosystem | 25 | Phase 2-5 |
| 11 | Testing, performance & reliability | 25 | Phase 1-3 |
| 12 | Deployment, documentation & audit | 25 | Phase 0-5 |
| — | **TOTAL** | **380** | — |

---

## Workstream 1 — Research & humanitarian requirements (25 tasks)

| ID | Task | Description | Deliverable | Depends | Priority | Complexity | Acceptance | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| HOS-001 | Study field-data collection ecosystem | Document KoboToolbox, ODK, CommCare, SurveyCTO, ONA capabilities from primary docs. | Docs update in COMPETITOR-ANALYSIS.md | — | P0 | M | Every product listed with verified source URL and access date; no invented weaknesses. | Peer review against cited sources. | Completed — Phase Zero deliverable |
| HOS-002 | Study health information systems | Document DHIS2 aggregate/Tracker model and its scope boundary. | COMPETITOR-ANALYSIS.md §2 | — | P0 | S | DHIS2 scope boundary stated from dhis2.org published material. | Source check. | Completed — Phase Zero deliverable |
| HOS-003 | Study M&E platforms | Document ActivityInfo and LogAlto-class platforms. | COMPETITOR-ANALYSIS.md §2 | — | P0 | S | Aggregation/partner model documented. | Source check. | Completed — Phase Zero deliverable |
| HOS-004 | Study protection case-management systems | Document Primero/CPIMS precedent for sensitive casework. | COMPETITOR-ANALYSIS.md §2 | — | P0 | S | Access-model precedent captured for Humane Protect design. | Source check. | Completed — Phase Zero deliverable |
| HOS-005 | Study ERP/CRM offerings for NGOs | Document SAP/NetSuite/Dynamics/Salesforce nonprofit scope and cost structure. | COMPETITOR-ANALYSIS.md §3 | — | P1 | M | Scope boundaries documented; cost claims marked WORKING-KNOWLEDGE. | Source check. | Completed — Phase Zero deliverable |
| HOS-006 | Map humanitarian data standards | IATI 2.03, HXL, HDX schemas and publication flows. | INTEROPERABILITY-RESEARCH.md | — | P0 | M | Standards verified at canonical URLs; version numbers confirmed. | Link check. | Completed — Phase Zero deliverable |
| HOS-007 | Study Sphere and CHS applicability | Which CHS commitments map to product modules. | HUMANITARIAN-STANDARDS.md | — | P0 | S | CHS nine commitments mapped to modules. | Editorial review. | Completed — Phase Zero deliverable |
| HOS-008 | Study humanitarian data-protection guidance | ICRC Handbook + OCHA data responsibility principles absorbed into design rules. | HUMANITARIAN-STANDARDS.md §1-3 | — | P0 | M | Key principles converted into design rules with traceability. | Editorial review. | Completed — Phase Zero deliverable |
| HOS-009 | Baseline data-sovereignty research | Deployment ladder + residency considerations. | DATA-SOVEREIGNTY-RESEARCH.md | — | P0 | S | Ladder documented with honest limitations. | Editorial review. | Completed — Phase Zero deliverable |
| HOS-010 | Offline-first precedent research | ODK/Kobo/CommCare offline patterns and browser limits. | OFFLINE-FIRST-RESEARCH.md | — | P0 | M | Technical envelope table with design consequences. | Editorial review. | Completed — Phase Zero deliverable |
| HOS-011 | Disaster-feed landscape research | USGS/GDACS/ReliefWeb/FIRMS/GIBS access methods and credentials. | DISASTER-INTELLIGENCE-RESEARCH.md | — | P0 | M | USGS feed live-verified; every feed has access method + status. | Feed probe log. | Completed — Phase Zero deliverable |
| HOS-012 | Security threat profile research | Humanitarian-specific threat classes from directive Part 13. | SECURITY-THREAT-MODEL.md | — | P0 | M | 15 threat classes mapped to control intent + limitations. | Security review. | Completed — Phase Zero deliverable |
| HOS-013 | Technology compatibility spike plan | Define Turso/CRDT/browser-stack spike plan with Go/No-Go gates. | TECHNOLOGY-RESEARCH.md §1 + ADR-002/003 | — | P0 | S | Spike tasks exist in workstream 5 with gates. | Roadmap check. | Completed — Phase Zero deliverable |
| HOS-014 | Field-user persona definition | Field worker, caseworker, finance director, cluster coordinator, donor personas. | docs/strategy persona appendix | — | P1 | M | ≥6 personas with connectivity/device/literacy constraints. | Editorial review. | Not started |
| HOS-015 | Practitioner interview program design | Interview guide + recruitment plan for 15 field practitioners. | Interview kit | — | P1 | M | Guide covers spreadsheet-glue thesis validation. | Pilot with 2 testers. | Not started |
| HOS-016 | Field interviews (15 practitioners) | Conduct and synthesize interviews to validate/refute hypotheses. | docs/research/field-interviews.md | Practitioner interview program design | P1 | L | ≥15 interviews synthesized; hypotheses marked validated/refuted. | Synthesis reviewed by 2 readers. | Not started |
| HOS-017 | Grassroots-org pricing sensitivity survey | Survey affordability thresholds for community tier. | Survey report | — | P2 | S | ≥30 responses; pricing bands proposed. | Data sanity check. | Not started |
| HOS-018 | Regulatory jurisdiction checklist | GDPR + key national regimes relevant to pilot countries. | Legal checklist (counsel-reviewed) | — | P1 | L | Checklist signed off by qualified counsel; no software checkbox claims. | Counsel review. | Not started |
| HOS-019 | Beneficiary consent-UX precedent study | How consent is captured in crisis contexts (ICRC precedents). | Consent design note | — | P1 | M | Coerced-consent risk documented with mitigations. | Ethics review. | Not started |
| HOS-020 | 3W/4W coordination reporting study | Cluster reporting formats and cadences. | Coordination research note | — | P2 | S | Sample cluster reports analyzed. | Source check. | Not started |
| HOS-021 | Cash & voucher assistance landscape | Mobile-money APIs (documented), e-voucher precedents, FSP fee structures. | CVA research note | — | P1 | M | Provider APIs listed with auth requirements; no connection claims. | Source check. | Not started |
| HOS-022 | Supply-chain system precedents | FEFO, kitting, fleet, customs precedents in sector tools. | Supply research note | — | P2 | S | Scope boundary vs ERP documented. | Source check. | Not started |
| HOS-023 | Accessibility needs research | Low-literacy, shared-device, low-bandwidth requirements. | Accessibility research note | — | P1 | M | WCAG 2.2 AA target + field constraints documented. | Editorial review. | Not started |
| HOS-024 | Infrastructure cost model | Spreadsheet model of hosting costs at 1/10/100 orgs. | Cost model | — | P1 | M | Costs from published pricing pages with dates; free-tier economics explicit. | Numbers recomputed independently. | Not started |
| HOS-025 | Research synthesis + traceability matrix v1 | Consolidate research into REQUIREMENT-TRACEABILITY-MATRIX.md v1. | planning/REQUIREMENT-TRACEABILITY-MATRIX.md | WS1 tasks 1-24 | P0 | M | 200 problems + 100 capabilities mapped to workstreams. | Coverage audit. | Completed — Phase Zero deliverable |

## Workstream 2 — Product architecture & technical design (25 tasks)

| ID | Task | Description | Deliverable | Depends | Priority | Complexity | Acceptance | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| HOS-026 | ADR: technology stack | Record stack decision with rationale. | docs/decisions/ADR-001 | — | P0 | S | ADR accepted with consequences stated. | Editorial review. | Completed — Phase Zero deliverable |
| HOS-027 | ADR: hybrid sync model | CRDT-for-documents vs LWW+reconciliation for ledger. | docs/decisions/ADR-002 | — | P0 | M | Gate criteria for Phase 1 spike written. | Architecture review. | Completed — Phase Zero deliverable |
| HOS-028 | ADR: database topology | Postgres record + Turso edge candidate + local stores. | docs/decisions/ADR-003 | — | P0 | S | Go/No-Go criteria explicit. | Architecture review. | Completed — Phase Zero deliverable |
| HOS-029 | ADR: identity and auth | Passkeys-first, RBAC+ABAC, protection isolation. | docs/decisions/ADR-004 | — | P0 | S | Isolation domain for protection data specified. | Security review. | Completed — Phase Zero deliverable |
| HOS-030 | ADR: interoperability by default | Emit IATI/HXL; respect ODK/DHIS2/HDX. | docs/decisions/ADR-005 | — | P0 | S | Integration status doctrine included. | Editorial review. | Completed — Phase Zero deliverable |
| HOS-031 | ADR: no-fabrication doctrine | Constitutional data-honesty rule. | docs/decisions/ADR-006 | — | P0 | S | Release-blocker enforcement described. | Editorial review. | Completed — Phase Zero deliverable |
| HOS-032 | ADR: sovereignty ladder | Vercel edge-only; portable data plane. | docs/decisions/ADR-007 | — | P0 | S | Migration path credible. | Editorial review. | Completed — Phase Zero deliverable |
| HOS-033 | Master architecture document | Layer map, flows, tenancy, environment strategy. | docs/strategy/02-MASTER-ARCHITECTURE.md | ADR-001..007 | P0 | M | All 12 modules placed; flows end-to-end. | Architecture review. | Completed — Phase Zero deliverable |
| HOS-034 | Event-ledger schema design | Append-only events: actor, org, entity, type, hash-chain, sync status. | Schema spec (design doc) | Master architecture | P0 | L | All directive Pillar B event examples representable. | Schema review + sample replay test plan. | Not started |
| HOS-035 | Org/workspace tenancy model design | Org → workspace → office → project → team → user graph. | Design doc | Master architecture | P0 | M | Query scoping rules unambiguous. | Design review. | Not started |
| HOS-036 | Permission model design (RBAC+ABAC) | Role catalog + attribute rules incl. protection isolation. | Design doc | Tenancy model | P0 | L | Warehouse admin cannot read GBV notes by construction. | Negative-permission test plan. | Not started |
| HOS-037 | Consent data model | Granular, revocable, event-recorded consent. | Design doc | Event-ledger schema | P1 | M | Consent events replayable; revocation propagates. | Design review. | Not started |
| HOS-038 | Beneficiary data model | Person, household, dependency, vulnerability, credentials. | Design doc | Tenancy model | P0 | L | Directive 13-22 problem set representable. | Schema review. | Not started |
| HOS-039 | Sync protocol design | Event push/pull, cursors, idempotency, resumability. | Design doc | Event-ledger schema | P0 | L | Airplane-mode scenario works on paper end-to-end. | Scenario walkthrough. | Not started |
| HOS-040 | Media pipeline design | Signed uploads, checksums, downscaling, residency. | Design doc | Database topology | P1 | M | Resumable + checksum verified design. | Design review. | Not started |
| HOS-041 | Approval-workflow engine design | Multi-step approvals with delegation and limits. | Design doc | Tenancy model | P1 | M | Directive 4/5/8 approval cases representable. | Design review. | Not started |
| HOS-042 | Reporting architecture design | Derived views from events, no manual re-entry. | Design doc | Event-ledger schema | P1 | M | Donor report derives from events only. | Design review. | Not started |
| HOS-043 | AI provider-abstraction design | Provider-neutral interface, private inference path. | Design doc | Master architecture | P2 | M | No hard-coded provider; evidence-grounding specified. | Design review. | Not started |
| HOS-044 | Disaster-intelligence service design | Feed registry, health states, cache policy. | Design doc | Disaster-feed landscape research | P1 | M | Every feed has status model. | Design review. | Not started |
| HOS-045 | Map/GeoJSON spatial design | Spatial columns, precision policy, public-map sanitization. | Design doc | Master architecture | P1 | M | Beneficiary exact coords restricted by construction. | Security review. | Not started |
| HOS-046 | Notification fabric design | In-app + email digest + webhook out. | Design doc | Tenancy model | P2 | S | Rate-limited, preference-aware. | Design review. | Not started |
| HOS-047 | Desktop-client architecture sketch | Tauri candidate evaluation for Phase 5. | Research note | Master architecture | P3 | S | Same-core schema/sync principle stated. | Editorial review. | Not started |
| HOS-048 | Migration/coexistence strategy | CSV import adapters for incumbents. | Design doc | Event-ledger schema | P2 | M | Round-trip import validated on sample datasets. | Import test plan. | Not started |
| HOS-049 | Capacity & scaling design | Event volume estimates, partitioning plan. | Design doc | Event-ledger schema | P2 | M | 10x growth modeled without re-architecture. | Model review. | Not started |
| HOS-050 | Architecture review board ritual | Monthly review of ADR changes and exceptions. | Process doc | — | P1 | S | Decisions logged; drift tracked. | Process audit. | Not started |

## Workstream 3 — Brand, design system & public website (30 tasks)

| ID | Task | Description | Deliverable | Depends | Priority | Complexity | Acceptance | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| HOS-051 | Brand narrative and voice | Honest, institutional, humane; no AI-speak; no fake claims. | Voice guide | — | P0 | S | Voice rules enforced on all site copy. | Copy review. | Not started |
| HOS-052 | Name and domain lock-in | Humanity OS / humaneos.vercel.app association documented. | Brand note | — | P0 | S | Domain live and verified. | URL check. | Completed — Phase Zero deliverable |
| HOS-053 | Design tokens: palette | Field Ink / Ivory / Sage / Clay / Brass complementary to founder portfolio. | Tokens in code + doc | Brand narrative | P0 | S | Contrast ratios pass WCAG AA. | Automated contrast test. | Completed — Phase Zero deliverable |
| HOS-054 | Design tokens: typography | Instrument Serif + Manrope + IBM Plex Mono system. | Tokens in code | — | P0 | S | Hierarchy consistent across pages. | Visual QA. | Completed — Phase Zero deliverable |
| HOS-055 | Design tokens: spacing/borders/motion | 8px scale, hairline borders, restrained motion. | Tokens in code | — | P0 | S | Motion respects prefers-reduced-motion. | Visual QA. | Completed — Phase Zero deliverable |
| HOS-056 | Site information architecture | Route map incl. planned vs deferred pages. | IA doc | — | P0 | S | Deferred routes (/app,/demo) documented with rationale. | Editorial review. | Not started |
| HOS-057 | Public site scaffold | Next.js static project, fonts, tokens, base layout. | Repo + running site | Design tokens | P0 | M | Builds clean; Lighthouse ≥95 perf target baseline. | Build + Lighthouse. | Completed — Phase Zero deliverable |
| HOS-058 | Hero and honest status presentation | RESEARCH & DEVELOPMENT + COMING SOON status chips. | Home page | Site scaffold | P0 | M | No completed-product claims; status visible above the fold. | Copy + QA review. | Completed — Phase Zero deliverable |
| HOS-059 | Problem statement page section | Fragmented-tooling narrative grounded in research. | Home page section | Competitor analysis | P0 | S | Claims trace to research docs. | Copy review. | Completed — Phase Zero deliverable |
| HOS-060 | Vision and pillars section | Four pillars presented as design commitments. | Home page section | Master architecture | P0 | S | Pillar language matches ADRs. | Copy review. | Completed — Phase Zero deliverable |
| HOS-061 | Modules overview section | Twelve Humane modules as planned capabilities. | Home + /platform | IA | P0 | M | Every module labeled planned. | QA label audit. | Completed — Phase Zero deliverable |
| HOS-062 | /platform architecture tour | Layer diagram + module detail + flow explanations. | /platform page | Master architecture | P1 | M | Diagrams labeled PROPOSED. | QA. | Completed — Phase Zero deliverable |
| HOS-063 | /manifesto page | Dignity, consent, sovereignty, open-protocol commitments. | /manifesto page | Voice guide | P1 | S | Commitments listed with plain language. | Copy review. | Completed — Phase Zero deliverable |
| HOS-064 | /security page | Threat model summary; implemented vs planned separation. | /security page | Threat model | P1 | M | No certification claims; separation explicit. | Security copy review. | Completed — Phase Zero deliverable |
| HOS-065 | /roadmap page | Phase plan + live task counters (honest numbers from roadmap file). | /roadmap page | 380-task roadmap | P1 | M | Counters match roadmap JSON exactly. | Automated counter check. | Completed — Phase Zero deliverable |
| HOS-066 | /access page (pricing intent) | Community Core intent + institutional/enterprise/sovereign tiers as intent. | /access page | Voice guide | P1 | S | Nothing advertised as currently available. | Copy review. | Completed — Phase Zero deliverable |
| HOS-067 | /contact page | Collaboration/volunteer/advisory contact path. | /contact page | — | P1 | S | Mailto path works; no form data harvesting claims. | Link test. | Completed — Phase Zero deliverable |
| HOS-068 | Responsive layout QA | Desktop/tablet/mobile across all pages. | QA report | All pages | P0 | M | No horizontal overflow; touch targets ≥44px. | Browser matrix. | Completed — Phase Zero deliverable |
| HOS-069 | Accessibility audit v1 | Keyboard nav, ARIA, contrast, reduced motion. | A11y report | All pages | P1 | M | Zero critical a11y issues. | axe/manual audit. | Not started |
| HOS-070 | SEO + metadata + sitemap | Titles, descriptions, OG, sitemap.xml, robots. | SEO layer | IA | P1 | S | Sitemap matches live routes. | Crawler check. | Completed — Phase Zero deliverable |
| HOS-071 | Analytics decision (privacy-first) | Decide and document approach or deferral. | Decision note | — | P2 | S | No invasive trackers by default. | Review. | Not started |
| HOS-072 | OG image and social preview | Branded preview card. | OG assets | Design tokens | P2 | S | Renders correctly in link previews. | Preview test. | Not started |
| HOS-073 | Deployment pipeline for humaneos project | Vercel project link + prod deploy + domain verify. | Live deployment | Site scaffold | P0 | M | https://humaneos.vercel.app serves latest build; token never committed. | Deploy verification. | Completed — Phase Zero deliverable |
| HOS-074 | Module detail pages /field /id /protect /grants /ledger /supply /pulse | Seven informational module pages with status chips. | Module pages | Modules overview | P2 | L | Each page: problem, workflow, users, integrations, status. | Copy + QA. | Not started |
| HOS-075 | /for/* audience pages (4) | UN / INGO / grassroots / donor audience pages. | Audience pages | Voice guide | P2 | M | No fabricated relationships. | Copy review. | Not started |
| HOS-076 | /demo interactive crisis sandbox | SIMULATED-marked walkthrough scenario. | /demo page | Module detail pages | P3 | XL | All 13 directive demo beats represented; visibly simulated. | Playthrough test. | Not started |
| HOS-077 | /app entry page (deferred) | Placeholder explaining app ships with product. | Placeholder | IA | P2 | S | Clearly not a login to working software. | QA. | Not started |
| HOS-078 | /protocol page v1 | Open schemas, standards alignment, self-hosting intent. | /protocol page | Interoperability research | P2 | M | Standards links verified. | Link check. | Not started |
| HOS-079 | /developers docs scaffold v1 | Docs home with event schema sketches (clearly draft). | /developers page | Protocol page | P3 | M | Draft watermark present. | QA. | Not started |
| HOS-080 | Dark mode for public site | Tokenized dark theme. | Theme switch | Design tokens | P3 | M | Contrast passes AA in dark. | Visual QA. | Not started |

## Workstream 4 — Core platform & authentication (35 tasks)

| ID | Task | Description | Deliverable | Depends | Priority | Complexity | Acceptance | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| HOS-081 | Repo and monorepo layout for OS app | Separate app workspace, shared packages, CI skeleton. | Repo skeleton | — | P0 | M | CI green on skeleton. | CI run. | Not started |
| HOS-082 | Environment & secrets policy | Server-only env pattern; zero secrets client-side; scanning. | Policy + CI guard | — | P0 | S | Secret-scan passes; no service keys in client bundles. | Bundle scan. | Not started |
| HOS-083 | Auth skeleton (sessions) | Email+password (Argon2id) sessions; passkey-ready interface. | Working auth | Repo skeleton | P0 | L | Login/logout/session-expiry verified. | Auth test suite. | Not started |
| HOS-084 | Passkeys/WebAuthn enrollment | Register/authenticate with platform authenticators. | Passkey flow | Auth skeleton | P1 | L | Enrollment + login on Chrome/Safari. | WebAuthn test. | Not started |
| HOS-085 | Password recovery flow | Time-bound single-use recovery tokens. | Recovery flow | Auth skeleton | P0 | M | Token single-use + expiry enforced. | Recovery test. | Not started |
| HOS-086 | Session revocation | Server-side revocation list; logout-all devices. | Revocation service | Auth skeleton | P1 | M | Revoked session rejected within one request. | Session test. | Not started |
| HOS-087 | MFA (TOTP) support | TOTP enrollment + challenge. | MFA flow | Auth skeleton | P1 | M | TOTP verified with standard apps. | MFA test. | Not started |
| HOS-088 | Organization creation & onboarding | Signup → org → workspace bootstrap. | Onboarding flow | Auth skeleton | P0 | M | New org isolated from others by construction. | Isolation test. | Not started |
| HOS-089 | Invitations & role assignment | Invite tokens, role picker, join flow. | Invite flow | Onboarding | P0 | M | Expired/used tokens rejected. | Invite test. | Not started |
| HOS-090 | User profile & security settings | Profile, devices list, security events. | Profile UI | Auth skeleton | P1 | S | Users see own sessions and revoke them. | UI test. | Not started |
| HOS-091 | RBAC engine | Role catalog, permission checks middleware. | Authz service | Tenancy design | P0 | L | Every protected route enforces role. | Authz matrix test. | Not started |
| HOS-092 | ABAC layer (org/project scoping) | Attribute rules for project-level access. | ABAC service | RBAC engine | P1 | L | Cross-project access denied by construction. | Negative tests. | Not started |
| HOS-093 | Protection-data isolation domain | Separate roles + storage policy for GBV/CP records. | Isolation implementation | Permission model design | P0 | XL | Warehouse admin cannot read case notes (negative test). | Isolation suite. | Not started |
| HOS-094 | Audit log service | Queryable audit of sensitive actions. | Audit service | Event-ledger schema | P0 | M | Every sensitive read/write logged with actor. | Audit trail test. | Not started |
| HOS-095 | Event core: append-only ledger | Hash-chained event storage with replay. | Event service | Event-ledger schema | P0 | L | Tamper attempt breaks chain detection. | Integrity test. | Not started |
| HOS-096 | Compensating-event correction API | Corrections as new events; history immutable. | Correction API | Event core | P1 | L | No mutation path on finalized financial events. | API test. | Not started |
| HOS-097 | Organization settings | Profile, fiscal year, currency defaults, retention. | Settings UI | Onboarding | P1 | S | Settings scoped per org. | UI test. | Not started |
| HOS-098 | Workspace/project CRUD | Create/edit/archive projects with metadata. | CRUD UI+API | Onboarding | P0 | M | Archive hides from active lists. | CRUD test. | Not started |
| HOS-099 | Navigation & app shell | Role-aware navigation shell. | App shell | RBAC engine | P0 | M | Nav items respect permissions. | UI test. | Not started |
| HOS-100 | Organizational dashboard v1 | Counts, activity, feed of recent events. | Dashboard | Event core | P1 | M | Numbers derive from events only. | Reconciliation test. | Not started |
| HOS-101 | Notification service v1 | In-app notifications for approvals/mentions. | Notification service | Event core | P2 | M | No sensitive content in external channels. | Notification test. | Not started |
| HOS-102 | User management admin UI | List, suspend, transfer, offboard users. | Admin UI | RBAC engine | P1 | M | Offboarding revokes sessions immediately. | Offboarding test. | Not started |
| HOS-103 | API gateway conventions | Route naming, error envelope, pagination. | API conventions doc + middleware | Repo skeleton | P0 | S | Uniform error contract. | API contract test. | Not started |
| HOS-104 | Input validation framework | Zod-class schemas on every mutation. | Validation layer | API conventions | P0 | S | Malformed payloads rejected with 4xx. | Validation tests. | Not started |
| HOS-105 | Rate limiting | Per-route + per-IP limits. | Rate limiter | API gateway | P1 | S | Burst abuse throttled. | Load probe. | Not started |
| HOS-106 | File upload service | Signed-URL uploads, type/size policy, virus-scan hook. | Upload service | Media pipeline design | P1 | M | Oversize/type-mismatch rejected. | Upload tests. | Not started |
| HOS-107 | Demo environment isolation | Seeded demo org separate from prod. | Demo seed | Onboarding | P1 | M | Demo data cannot leak into real orgs. | Isolation test. | Not started |
| HOS-108 | Export framework (CSV/JSON) | Org-scoped exports with policy gates. | Export service | Permission model | P1 | M | Exports logged; policy rules enforced. | Export test. | Not started |
| HOS-109 | Import framework (CSV) v1 | Beneficiary/household import with preview. | Import service | Export framework | P2 | M | Preview diffs before commit. | Import test. | Not started |
| HOS-110 | Background jobs (pg-boss) | Job queue for async work. | Jobs service | Database topology | P1 | M | Retries + dead-letter visible. | Job test. | Not started |
| HOS-111 | Search service v1 | Postgres FTS over key entities. | Search service | CRUD | P2 | M | Org-scoped results only. | Search test. | Not started |
| HOS-112 | i18n framework | Locale infra + RTL readiness. | i18n layer | App shell | P2 | M | String externalized; RTL smoke test. | Locale test. | Not started |
| HOS-113 | Feature-flag service | Per-org flags for phased rollouts. | Flags service | Onboarding | P2 | S | Flags evaluated server-side. | Flag test. | Not started |
| HOS-114 | Observability (logs/metrics) | Structured logs, error tracking, uptime checks. | Observability stack | Repo skeleton | P1 | M | Incident reproducible from logs. | On-call drill. | Not started |
| HOS-115 | Design-system packaging for app | Shared tokens/components between site and app. | UI package | WS3 tokens | P1 | M | Storybook-class gallery rendered. | Component tests. | Not started |

## Workstream 5 — Database, cloud & synchronization (40 tasks)

| ID | Task | Description | Deliverable | Depends | Priority | Complexity | Acceptance | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| HOS-116 | Managed Postgres provisioning (IaC-lite) | Regions + backup policy + connection pooling. | Provisioned DB | — | P0 | M | Backups verified by restore test. | Restore drill. | Not started |
| HOS-117 | Schema migrations discipline | Versioned migrations, no destructive auto-apply to prod. | Migration tooling | Provisioned DB | P0 | S | Migrations reversible or flagged irreversible. | Migration dry-run. | Not started |
| HOS-118 | RLS enablement + verification | Row-level security as defense-in-depth. | RLS policies | Provisioned DB | P0 | L | Cross-tenant read blocked even with app bug. | RLS bypass test. | Not started |
| HOS-119 | Tenant isolation test suite | Automated cross-org access attempts. | Test suite | RLS | P0 | L | Zero successful cross-tenant access. | Continuous CI suite. | Not started |
| HOS-120 | Event store tables + indexes | Partitioned events table; cursor indexes. | Schema | Event-ledger schema | P0 | M | Insert p95 < 50ms at 1k events/s simulated. | Perf test. | Not started |
| HOS-121 | Hash-chain integrity implementation | prev-link + org-key chaining. | Integrity code | Event store | P0 | M | Tamper detection test passes. | Tamper test. | Not started |
| HOS-122 | Event replay service | Rebuild projections from events. | Replay service | Event store | P1 | L | Projection rebuilt identical to original. | Determinism test. | Not started |
| HOS-123 | Turso/libSQL spike | Field-replica sync feasibility + maturity assessment. | Spike report + Go/No-Go | ADR-003 | P0 | L | Documented decision with benchmarks. | Review board. | Not started |
| HOS-124 | Sync endpoint (push) | Batched, idempotent, resumable push. | Sync API | Event store | P0 | XL | Duplicate batches deduped; partial resumes. | Sync test suite. | Not started |
| HOS-125 | Sync endpoint (pull) | Cursor-based ordered pull with compaction. | Sync API | Push | P0 | XL | Clients converge to same order. | Convergence test. | Not started |
| HOS-126 | Offline client store (IndexedDB) | Local persistence layer with quotas. | Client store | App shell | P0 | L | Data survives refresh and restart. | Persistence test. | Not started |
| HOS-127 | Conflict resolution (document class) | CRDT merge per ADR-002. | Merge engine | Sync pull | P1 | XL | Concurrent edits converge deterministically. | Property test. | Not started |
| HOS-128 | Conflict resolution (ledger class) | LWW + server reconciliation + compensating events. | Reconciler | Sync pull | P1 | XL | Offline double-spend impossible. | Ledger test. | Not started |
| HOS-129 | Sync status UI | Per-record sync state, last-synced, errors. | UI component | Sync endpoints | P1 | M | User can see pending/synced/failed. | UI test. | Not started |
| HOS-130 | Resumable media uploads | Chunked uploads with checksums. | Media sync | File upload service | P1 | M | Interrupted upload resumes. | Media test. | Not started |
| HOS-131 | Object storage + signed URLs | Region-selectable buckets. | Storage layer | Provisioned DB | P0 | M | Expired URLs rejected. | URL test. | Not started |
| HOS-132 | Photo downscale pipeline | Device-side downscale before queue. | Pipeline | Resumable media | P1 | S | Upload size capped; quality acceptable. | Visual check. | Not started |
| HOS-133 | Backup & recovery runbook | Scheduled backups + restore drill. | Runbook + job | Provisioned DB | P0 | M | RTO/RPO documented and drilled. | Restore drill. | Not started |
| HOS-134 | Point-in-time recovery validation | PITR enabled and tested. | PITR config | Backup runbook | P1 | S | Restore to timestamp verified. | PITR drill. | Not started |
| HOS-135 | Cache layer (app-level) | Hot-path caching with invalidation. | Cache service | API conventions | P2 | S | Stale reads impossible after invalidation. | Cache test. | Not started |
| HOS-136 | Connection resilience | Retry/backoff for transient DB errors. | Resilience layer | API conventions | P1 | S | Transient failures absorbed. | Chaos probe. | Not started |
| HOS-137 | Multi-region readiness assessment | Latency/residency options documented. | Assessment doc | Provisioned DB | P2 | M | Regional pinning plan written. | Review. | Not started |
| HOS-138 | Data-retention engine | Per-entity retention policies + purge jobs. | Retention service | Event store | P1 | M | Purge leaves audit markers, not data. | Retention test. | Not started |
| HOS-139 | Export-to-event-stream archive | Full org export as JSONL + media. | Export archive | Export framework | P2 | M | Archive re-imports cleanly. | Round-trip test. | Not started |
| HOS-140 | SQLite-WASM evaluation | OPFS persistence viability matrix. | Eval note | Offline client store | P2 | M | Browser matrix results documented. | Browser matrix. | Not started |
| HOS-141 | Offline encryption at rest | Local store encryption where supported. | Encryption layer | Offline client store | P2 | L | Keys lifecycle documented; loss = data loss (communicated). | Crypto test. | Not started |
| HOS-142 | PWA service-worker strategy | Cache policy + update flow. | SW implementation | Offline client store | P1 | M | No stale app shell; update prompt. | Update test. | Not started |
| HOS-143 | Background sync fallbacks | Open-time sync for Safari. | Sync trigger UX | Sync endpoints | P1 | S | iOS users see explicit sync affordance. | Device test. | Not started |
| HOS-144 | Sync conflict UX | Resolution cards for user-visible conflicts. | Conflict UI | Conflict resolution | P1 | M | No silent data loss. | Conflict walkthrough. | Not started |
| HOS-145 | Shared-device profile switching | PIN/NFC profile switch without full logout. | Profile switcher | Offline client store | P2 | L | Profiles isolated locally. | Switch test. | Not started |
| HOS-146 | Device enrollment & management | Device registry, revocation, last-seen. | Device service | Auth skeleton | P2 | M | Revoked device cannot sync. | Revocation test. | Not started |
| HOS-147 | Event compaction & archival | Cold storage for aged events. | Archival job | Event store | P2 | M | Projections unaffected by archival. | Replay after archive. | Not started |
| HOS-148 | Metrics on sync health | Lag, failure, backlog dashboards. | Sync metrics | Observability | P1 | S | Ops can see stuck clients. | Dashboard check. | Not started |
| HOS-149 | Disaster-recovery plan (data) | Scenario runbooks for DB loss/region outage. | DR doc | Backup runbook | P2 | M | Drill completed annually. | DR drill. | Not started |
| HOS-150 | Cost instrumentation | Per-org usage metering for free-tier caps. | Metering service | Flags service | P2 | M | Caps enforceable per ADR-006-adjacent policy. | Metering test. | Not started |
| HOS-151 | Load test: event throughput | Target 1k events/s sustained. | Load report | Event store | P1 | M | Bottlenecks identified & documented. | k6-class run. | Not started |
| HOS-152 | Query performance budgets | p95 budgets per surface. | Budgets + tests | Schema | P1 | S | Budgets enforced in CI. | Perf CI. | Not started |
| HOS-153 | Data-model documentation portal | ERD + entity catalog for developers. | Docs portal | Schema | P2 | M | ERD generated from schema. | Doc lint. | Not started |
| HOS-154 | Sync protocol versioning | Versioned handshake for clients. | Protocol v1 | Sync endpoints | P2 | M | Old clients handled gracefully. | Compat test. | Not started |
| HOS-155 | Local-server profile architecture (design) | Field-server appliance spec for Phase 5. | Spec doc | Sync protocol | P3 | M | Deployment story credible. | Review. | Not started |

## Workstream 6 — Field operations & beneficiary management (40 tasks)

| ID | Task | Description | Deliverable | Depends | Priority | Complexity | Acceptance | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| HOS-156 | Form builder v1 (XLSForm-class) | Skip logic, constraints, cascading selects, media. | Form builder | App shell | P0 | XL | Directive 1-12 form features represented. | Form test battery. | Not started |
| HOS-157 | Offline form runtime | Fill forms with zero connectivity. | Offline runtime | Offline client store | P0 | XL | Airplane-mode completion works. | Offline test. | Not started |
| HOS-158 | GPS capture + geotag policy | Precision policy; restricted-precision flag. | GPS capture | Form builder | P1 | M | Exact coords restricted per security model. | Permission test. | Not started |
| HOS-159 | Multimedia evidence capture | Photo/audio/video attach with consent flag. | Media capture | Form builder | P1 | M | Media consent recorded as event. | Consent test. | Not started |
| HOS-160 | Multilingual forms | Form translations + locale pickers. | i18n forms | Form builder | P1 | M | RTL renders correctly. | Locale test. | Not started |
| HOS-161 | Voice-to-structured-data (research) | Speech pipeline for form answers (research + prototype). | Prototype + report | i18n forms | P3 | XL | Accuracy thresholds documented; human confirm step. | Field pilot. | Not started |
| HOS-162 | Repeating household groups | Repeatable member rosters in forms. | Repeat groups | Form builder | P0 | M | Add/remove members offline works. | Form test. | Not started |
| HOS-163 | Rapid disaster triage form | Severity-tagged rapid assessment. | Triage form | Form builder | P1 | M | Triage feeds incident map. | Workflow test. | Not started |
| HOS-164 | Baseline/endline comparison views | Study-linked comparison reports. | Comparison view | Reporting architecture | P2 | M | Same-cohort comparisons only. | Data check. | Not started |
| HOS-165 | Enumerator performance module | Submission rates, error rates per enumerator. | Enumerator report | Reporting architecture | P2 | S | No individual-location exposure. | Privacy check. | Not started |
| HOS-166 | Beneficiary profile (Humane ID v1) | Person records with identifiers, photos, vulnerability tags. | ID service | Beneficiary data model | P0 | XL | Org-scoped; consent-gated fields. | CRUD+perm tests. | Not started |
| HOS-167 | Household dependency mapping | Household graph: head, members, dependents. | Household graph | Beneficiary profile | P0 | L | Circular/invalid links rejected. | Graph test. | Not started |
| HOS-168 | Duplicate detection (deterministic) | Exact/fuzzy matching within org. | Dedup service | Beneficiary profile | P1 | L | False-merge rate measured; merge audited. | Dedup eval set. | Not started |
| HOS-169 | Privacy-preserving cross-agency dedup (research) | PSI-class research for inter-agency dedup. | Research note | Dedup service | P3 | XL | No raw PII exchange in design. | Crypto review. | Not started |
| HOS-170 | QR/NFC ration credentials | Portable credential issuance + scan-check. | Credential service | Beneficiary profile | P2 | L | Credential revocation propagates to scanners. | Credential test. | Not started |
| HOS-171 | Vulnerability scoring framework | Configurable scoring rubric with audit. | Scoring engine | Beneficiary profile | P1 | L | Scoring explainable; no hidden attributes. | Scoring test. | Not started |
| HOS-172 | Camp/site allocation support | Shelter/site assignment workflows. | Allocation module | Household graph | P2 | L | Capacity constraints enforced. | Allocation test. | Not started |
| HOS-173 | Cross-agency referral (closed-loop) | Referral out/in with status tracking. | Referral service | Consent data model | P2 | L | Loop closes or flags unresponsive. | Referral test. | Not started |
| HOS-174 | Beneficiary lifecycle states | Registered→verified→active→exited; archival. | Lifecycle engine | Beneficiary profile | P1 | M | State transitions audited. | State test. | Not started |
| HOS-175 | Proxy authorization | Authorized pickup/representative records. | Proxy module | Consent data model | P2 | M | Proxy scope limited + revocable. | Proxy test. | Not started |
| HOS-176 | Granular consent capture UI | Purpose-scoped consent toggles. | Consent UI | Consent data model | P0 | L | Consent per purpose revocable. | Consent test. | Not started |
| HOS-177 | Household registration flow | Guided offline household intake. | Intake flow | Offline form runtime | P0 | L | Directive problem 14-15 covered. | Flow test. | Not started |
| HOS-178 | Beneficiary verification workflow | Verification checklist + status. | Verification flow | Beneficiary profile | P1 | M | Verified-before-distribution gate. | Workflow test. | Not started |
| HOS-179 | Distribution planning (basic) | Lists by site/criteria with restraint checks. | Distribution module | Vulnerability scoring | P1 | L | No AI autonomy in eligibility (human gate). | Policy test. | Not started |
| HOS-180 | Distribution recording | Delivery confirmations, geotag, signature/photo. | Recording module | Distribution planning | P1 | L | Distribution emits ledger events. | Ledger check. | Not started |
| HOS-181 | Field team assignment | Teams, areas, rosters per project. | Team assignment | Team assignment design | P1 | M | Assignments respect office scoping. | Perm test. | Not started |
| HOS-182 | Field device profile (low-end Android) | Performance budget for cheap devices. | Perf pass | Offline form runtime | P1 | M | App usable on 2GB-class devices (test matrix). | Device matrix. | Not started |
| HOS-183 | Low-literacy UI mode | Iconic/audio-guided flows (prototype). | Prototype | Form builder | P2 | XL | Task completion without text reading in pilot. | Usability pilot. | Not started |
| HOS-184 | Offline queue inspection | Field-visible queue with errors/retry. | Queue UI | Sync status UI | P1 | S | Failed items explainable. | UI test. | Not started |
| HOS-185 | Assessment aggregation service | Rollups of form submissions to indicators. | Aggregation | Event core | P1 | L | Aggregates reconcilable to raw events. | Reconciliation. | Not started |
| HOS-186 | Needs-assessment dashboard | Severity/coverage views by area. | Dashboard | Aggregation | P1 | M | No household-level PII on dashboards. | Privacy check. | Not started |
| HOS-187 | Case-note scaffold (Humane Protect intake) | Restricted notes model ready for Phase 3 hardening. | Scaffold | Protection isolation domain | P1 | L | Notes invisible outside caseworker roles. | Isolation test. | Not started |
| HOS-188 | Beneficiary communication consent log | Outbound comms consent tracking. | Comms consent | Consent data model | P2 | S | No-contact flags honored. | Comms test. | Not started |
| HOS-189 | Feedback capture (field-facing) | Simple complaint/feedback intake tied to households. | Feedback intake | Feedback mechanisms design | P1 | M | Every feedback gets a ticket. | Flow test. | Not started |
| HOS-190 | Household geocoding policy | Coarse default; exact on approval. | Geo policy impl | GPS capture | P1 | M | Public surfaces get aggregation only. | Map privacy test. | Not started |
| HOS-191 | Beneficiary portal (future, research) | Self-service portals research. | Research note | — | P3 | S | Threat model drafted. | Review. | Not started |
| HOS-192 | Registration kits (offline-first setup) | Starter forms + site lists for new orgs. | Kit templates | Form builder | P2 | M | New org field-ready in <1 day. | Kit walkthrough. | Not started |
| HOS-193 | Biometric readiness research | Standards, vendors, legal gating; no SDK commitment. | Research note | Consent data model | P3 | L | Legal/ethics gates documented. | Ethics review. | Not started |
| HOS-194 | Referral directory v1 | Service directory per operating area. | Directory | Referral service | P2 | S | Directory scoped per workspace. | CRUD test. | Not started |
| HOS-195 | Field data quality checker | Real-time validation + outlier flags. | DQ checker | Aggregation | P1 | M | Outliers flagged at entry, not later. | DQ test. | Not started |

## Workstream 7 — Finance, grants & supply chain (35 tasks)

| ID | Task | Description | Deliverable | Depends | Priority | Complexity | Acceptance | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| HOS-196 | Chart of accounts & fiscal periods | CoA config, fiscal calendar, period locking. | Ledger foundation | Event core | P0 | L | Closed periods immutable. | Period test. | Not started |
| HOS-197 | Multi-currency core | Currency table, rates, base-currency conversion. | FX service | Ledger foundation | P0 | L | Round-trip conversions verified. | FX test. | Not started |
| HOS-198 | Exchange gains/losses engine | Revaluation events per directive #44. | Revaluation engine | Multi-currency core | P2 | L | Revaluation auditable + reversible via compensating events. | Revaluation test. | Not started |
| HOS-199 | Journal entry service | Double-entry journals from events. | Journal service | Ledger foundation | P0 | L | Dr/Cr balance enforced. | Balance test. | Not started |
| HOS-200 | Cost centers & grant coding | Grant/project cost-center tagging. | CC service | Journal service | P0 | M | Every expense carries a cost center. | Validation test. | Not started |
| HOS-201 | Budget v1 (versioned) | Budget lines, versions, variance. | Budget service | Cost centers | P0 | L | Version history immutable. | Versioning test. | Not started |
| HOS-202 | Burn-rate monitoring | Burn vs plan by grant/cost center. | Burn report | Budget v1 | P1 | M | Derived from events only. | Reconciliation. | Not started |
| HOS-203 | Expense capture & receipts | Expense entry + receipt attach + no-receipt workflow. | Expense module | Journal service | P1 | M | Directive #38 no-receipt compliance represented. | Expense test. | Not started |
| HOS-204 | Approval hierarchies (finance) | Limits by role/amount, delegation. | Approval engine | Approval-workflow design | P0 | M | Limit breaches require escalation. | Approval test. | Not started |
| HOS-205 | Petty cash & cash advances | Advance issue/liquidation workflow. | Petty cash module | Approval hierarchies | P1 | M | Directive #44 reconciliation covered. | Reconciliation test. | Not started |
| HOS-206 | Bank/payment reconciliation v1 | Statement import + matching suggestions. | Reconciliation | Journal service | P2 | L | Matched/unmatched visible; suggestions audited. | Recon eval. | Not started |
| HOS-207 | Hyperinflation accounting (research) | Multi-ledger approach for hyperinflationary contexts. | Research + design note | Multi-currency core | P3 | L | Approach documented vs standards (IAS 29-class, WORKING-KNOWLEDGE). | Accounting review. | Not started |
| HOS-208 | Donor fund segregation | Funds with restrictions + release rules. | Fund service | Cost centers | P0 | L | Restricted funds cannot fund unrestricted spend. | Segregation test. | Not started |
| HOS-209 | Grant lifecycle (Humane Grants v1) | Proposal→award→implementation→reporting→closeout. | Grant service | Donor fund segregation | P0 | XL | Lifecycle states audited. | Lifecycle test. | Not started |
| HOS-210 | Logframe builder | Goals→outcomes→outputs→indicators tree. | Logframe service | Grant lifecycle | P1 | L | Logframe linked to MEAL indicators. | Linkage test. | Not started |
| HOS-211 | Budget-logframe-workplan sync | Live linkage per directive #27. | Sync layer | Logframe builder | P2 | XL | Editing budget flags workplan impacts. | Sync test. | Not started |
| HOS-212 | Donor compliance guardrails | Configurable donor rules validated at entry. | Rules engine | Grant lifecycle | P1 | L | Directive #29 contextual rules enforced. | Rules test. | Not started |
| HOS-213 | Co-financing & shared-cost allocation | Split-cost allocation across grants. | Allocation engine | Cost centers | P2 | L | Allocation audit trail complete. | Allocation test. | Not started |
| HOS-214 | Sub-grantee due diligence | Partner vetting records + expiry. | Due-diligence module | Grant lifecycle | P2 | M | Expired vetting flags projects. | Flag test. | Not started |
| HOS-215 | Donor CRM (light) | Donor profiles, contacts, pipeline. | CRM module | Grant lifecycle | P2 | M | Pipeline stages visible to authorized roles. | Perm test. | Not started |
| HOS-216 | Overhead recovery tracking | Indirect-rate calculation + recovery report. | Overhead module | Cost centers | P2 | M | Recovery % traceable to policy. | Calc test. | Not started |
| HOS-217 | Pledge reconciliation | Pledged vs received with aging. | Pledge module | Donor fund segregation | P2 | S | Aging report accurate. | Data check. | Not started |
| HOS-218 | Audit-ready archive builder | Grant audit pack export. | Archive export | Export framework | P1 | M | Pack complete per checklist. | Checklist test. | Not started |
| HOS-219 | Fraud analytics: ghost-beneficiary graph | Graph checks for collusion patterns. | Analytics prototype | Dedup service | P2 | XL | Prototype flags seeded fraud cases. | Eval set. | Not started |
| HOS-220 | Bid-rigging scanner (prototype) | Bid clustering + winner concentration checks. | Scanner prototype | Analytics prototype | P3 | L | Seeded collusion flagged. | Eval set. | Not started |
| HOS-221 | Vendor registry & screening | Vendor master + sanctions screening hook. | Vendor service | Vendor registry design | P0 | M | Screening logged per vendor. | Screening test. | Not started |
| HOS-222 | Fuzzy sanctions screening | Name-match screening with hit review. | Screening service | Vendor registry | P2 | L | False-positive workflow defined; lists updated via policy. | Hit review. | Not started |
| HOS-223 | Procurement request → PO flow | Requisition→approval→PO→GRN. | Procurement flow | Approval hierarchies | P0 | L | Split-purchase threshold check (directive #43). | Threshold test. | Not started |
| HOS-224 | Warehouse & inventory master | Items, units, categories, batch/expiry. | Inventory service | Procurement flow | P0 | L | Directive 53-62 representable. | CRUD test. | Not started |
| HOS-225 | FEFO stock control | First-expiry-first-out enforcement. | FEFO engine | Warehouse master | P1 | L | FEFO violations blocked or justified+audited. | FEFO test. | Not started |
| HOS-226 | Multi-warehouse transfers | Inter-site transfer with in-transit state. | Transfer module | FEFO engine | P1 | M | In-transit loss reconciliation. | Transfer test. | Not started |
| HOS-227 | Last-mile custody chain | Handover records to final distribution point. | Custody module | Transfer module | P2 | L | Directive #37 custody verification represented. | Custody test. | Not started |
| HOS-228 | Fleet & asset registries | Vehicles + assets with maintenance log. | Fleet module | Warehouse master | P2 | M | Directive #59/#82 partial coverage. | CRUD test. | Not started |
| HOS-229 | Reorder alerts & stock visibility | Min/max alerts + cross-site visibility. | Alerts | Warehouse master | P1 | S | Alerts actionable per site. | Alert test. | Not started |
| HOS-230 | Donor-report financial pack | Grant financial report generator. | Report pack | Burn report | P1 | M | Numbers reconcile to ledger. | Reconciliation. | Not started |

## Workstream 8 — MEAL, GIS & disaster intelligence (35 tasks)

| ID | Task | Description | Deliverable | Depends | Priority | Complexity | Acceptance | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| HOS-231 | Indicator registry | Indicator catalog with disaggregations. | Indicator service | Logframe builder | P0 | M | Directive 63-64 representable. | CRUD test. | Not started |
| HOS-232 | Logframe-indicator binding | Bind indicators to logframe levels. | Binding layer | Indicator registry | P1 | M | Double counting prevented structurally (#65). | Data check. | Not started |
| HOS-233 | Demographic disaggregation engine | Sex/age/disability/etc. cuts. | Disagg engine | Indicator registry | P1 | L | Disaggs validated against source data. | Disagg test. | Not started |
| HOS-234 | PDM (post-distribution monitoring) module | PDM survey cycles + reports. | PDM module | Form builder | P1 | M | Directive #66 flow complete. | Flow test. | Not started |
| HOS-235 | Community feedback & complaint module | Closed-loop tickets with SLA states. | CFM module | Feedback intake | P1 | L | Directive #67 closed loop enforced. | Loop test. | Not started |
| HOS-236 | Whistleblower channel (protected) | Confidential intake with retaliation safeguards. | WB module | CFM module | P2 | L | No identity exposure to unauthorized roles. | Isolation test. | Not started |
| HOS-237 | Live MEAL dashboards | Indicator dashboards from events. | Dashboards | Aggregation | P1 | L | Numbers reconcile to raw events (#68). | Reconciliation. | Not started |
| HOS-238 | Data-quality audit module | DQ rules, outlier reports, audit trail (#69). | DQ module | Data-quality checker | P1 | M | DQ score visible per dataset. | DQ test. | Not started |
| HOS-239 | 3W/4W mapping module | Who-what-where/when matrix + map. | 3W module | Map/GeoJSON design | P1 | L | Directive #70 + innovation gap #17 covered. | Coverage test. | Not started |
| HOS-240 | Lessons-learned registry | Structured lessons linked to projects. | Lessons module | CFM module | P2 | S | Directive #71 represented. | CRUD test. | Not started |
| HOS-241 | Cost-per-outcome transparency | Outcome-linked costing reports. | CPO reports | Cost centers | P3 | XL | Methodology documented before UI. | Methodology review. | Not started |
| HOS-242 | MapLibre base maps + layers | OSM/vector basemaps, layer registry. | Map service | Map/GeoJSON design | P0 | M | Tiles load with attribution; usage policy respected. | Map QA. | Not started |
| HOS-243 | Incident management module | Incidents: classification, severity, escalation. | Incident service | Event core | P0 | L | Directive Part 9-F classes covered. | Incident test. | Not started |
| HOS-244 | Map-based incident view | Incidents on map with filters. | Incident map | Map service | P1 | M | Sensitive locations excluded from public view. | Privacy test. | Not started |
| HOS-245 | Hazard mapping layer | Historical hazard layers from open data. | Hazard layers | Map service | P2 | M | Directive 91-100 hazard mapping covered. | Layer QA. | Not started |
| HOS-246 | Impact-zone overlays | Affected-area polygons with source metadata. | Zones module | Hazard layers | P2 | M | Zone provenance displayed. | Metadata check. | Not started |
| HOS-247 | Operational area boundaries | Admin boundaries import (GeoJSON). | Boundaries service | Map service | P1 | M | Cascading selection in forms uses boundaries. | Geo test. | Not started |
| HOS-248 | USGS earthquake feed integration | Live GeoJSON fetch + registry entry. | Feed integration | Disaster-intelligence service design | P0 | M | Feed VERIFIED-LIVE (probe 2026-11-15); UI shows source+freshness. | Feed test. | Not started |
| HOS-249 | GDACS feed integration | Alerts per documented GDACS API. | Feed integration | Feed registry | P1 | M | Endpoint confirmed against official docs before connect. | Feed test. | Not started |
| HOS-250 | ReliefWeb API integration | Reports/disasters via api.reliefweb.int. | Feed integration | Feed registry | P1 | M | API docs confirmed; rate limits respected. | Feed test. | Not started |
| HOS-251 | NASA FIRMS fire data | Active-fire layers via MAP_KEY. | Feed integration | Feed registry | P2 | M | Credential requirement documented; CONFIGURATION REQUIRED state shown. | Feed test. | Not started |
| HOS-252 | NASA GIBS imagery layers | Public imagery tiles as map layers. | Layer integration | Map service | P1 | M | REACH-VERIFIED base; labeled imagery date. | Layer QA. | Not started |
| HOS-253 | Copernicus EMS mapping research | Licensing + access path for CEMS products. | Research note | Feed registry | P2 | S | Licensing documented. | Legal review. | Not started |
| HOS-254 | Feed-health registry & monitor | Status per feed: LIVE/CACHED/UNAVAILABLE etc. | Registry service | Feed integrations | P0 | M | Directive Part 20 statuses enforced. | Status test. | Not started |
| HOS-255 | Crisis map UX (public, sanitized) | Searchable/filterable public crisis map. | Crisis map UI | Incident map | P1 | L | No sensitive operational data public. | Privacy audit. | Not started |
| HOS-256 | Event detail panels | Source, time, magnitude, status, freshness. | Event panel | Crisis map UX | P1 | M | Directive 9-H fields present. | UI test. | Not started |
| HOS-257 | Alert subscription architecture | Email/webhook subscriptions design. | Subscriptions design | Notification service | P2 | M | Design doc only this phase. | Design review. | Not started |
| HOS-258 | Satellite damage-to-dispatch (research) | Workflow research for imagery-driven dispatch. | Research note | GIBS layers | P3 | XL | Explicit research label; no live claims. | Review. | Not started |
| HOS-259 | Space-weather/comms alerts (research) | NOAA SWPC-class sources for comms resilience. | Research note | Feed registry | P3 | S | Sources identified; no fabrication. | Source check. | Not started |
| HOS-260 | Cyber advisory section (defensive) | Public advisories from legitimate sources. | Advisory feed | Feed registry | P2 | M | Defensive only per directive 9-G. | Source check. | Not started |
| HOS-261 | Anticipatory action triggers (research) | Forecast-trigger frameworks research. | Research note | Hazard layers | P3 | L | Directive 79 research documented. | Review. | Not started |
| HOS-262 | Historical event views | Past incidents timeline on map. | History view | Incident map | P2 | M | Time-filterable history. | UI test. | Not started |
| HOS-263 | Operational notes on events | Org-private annotations vs public notes. | Notes module | Crisis map UX | P2 | S | Privacy split enforced. | Perm test. | Not started |
| HOS-264 | Crisis-command console (Humane Command v1) | Org-wide status board with approvals. | Command console | Incident service | P2 | XL | Directive 63 crisis console represented. | Workflow test. | Not started |
| HOS-265 | MEAL interoperability exports (HXL-tagged) | Indicator datasets tagged for HDX. | Export module | Reporting architecture | P2 | M | Tags validate with HXL tools. | Validation. | Not started |

## Workstream 9 — Security, privacy & compliance (40 tasks)

| ID | Task | Description | Deliverable | Depends | Priority | Complexity | Acceptance | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| HOS-266 | Security baseline (headers/CSP) | CSP, HSTS, frame/referrer policy. | Headers config | Repo skeleton | P0 | S | A-grade header posture on scan. | Header scan. | Not started |
| HOS-267 | Dependency scanning in CI | Audit + Dependabot + lockfile policy. | CI integration | CI skeleton | P0 | S | No critical vulns at release gates. | CI gate. | Not started |
| HOS-268 | Secrets management audit | Env-only secrets; rotation runbook. | Secrets runbook | Environment policy | P0 | S | No secrets in git history (scan). | History scan. | Not started |
| HOS-269 | Threat model v1 (living) | STRIDE-informed doc per threat class. | Threat model doc | Security threat profile research | P0 | L | All 15 directive threats covered with limitations. | Security review. | Not started |
| HOS-270 | Tenant-isolation hardening | App-layer + RLS verification. | Hardening pass | Tenant isolation suite | P0 | XL | Red-team checklist passes. | Isolation suite. | Not started |
| HOS-271 | RBAC/ABAC penetration checklist | Negative-permission test battery. | Test battery | ABAC layer | P0 | L | Unauthorized matrix access fails. | Authz suite. | Not started |
| HOS-272 | Protection-domain audit stream | Dedicated audit for sensitive reads. | Audit stream | Protection isolation | P0 | M | Every case read logged; alerts on bulk reads. | Audit test. | Not started |
| HOS-273 | Data-minimization engine | Field-level minimization defaults. | Minimization pass | Consent data model | P1 | M | Default views exclude sensitive fields. | Privacy test. | Not started |
| HOS-274 | Consent enforcement layer | Runtime enforcement of consent flags. | Consent engine | Consent data model | P0 | L | Revoked consent stops processing paths. | Consent test. | Not started |
| HOS-275 | Encryption at rest (managed) | Provider-managed AES-256 verified. | Config + attestation | Provisioned DB | P0 | S | Provider attestation documented. | Config audit. | Not started |
| HOS-276 | Encryption key strategy (org-held research) | Envelope encryption research. | Research note | Encryption at rest | P2 | XL | Design documented; no premature claim. | Crypto review. | Not started |
| HOS-277 | MFA rollout enforcement policy | MFA required for admin roles. | Policy config | MFA support | P1 | S | Admin actions require MFA. | Policy test. | Not started |
| HOS-278 | Session security policy | Timeouts, binding, revocation UX. | Policy | Session revocation | P1 | S | Idle timeout + device list live. | Session test. | Not started |
| HOS-279 | Duress PIN research | Feasibility + limits (directive warning). | Research note | Auth skeleton | P3 | L | Honest limits documented; no fake panic-wipe. | Security review. | Not started |
| HOS-280 | Remote-revocation limits doc | What remote commands can/cannot do offline. | Honesty doc | Device enrollment | P1 | S | Limits published in security page. | Editorial review. | Not started |
| HOS-281 | Export water marking + policy | Watermarked exports, approval gates. | Export policy impl | Export framework | P1 | M | Watermark present; approvals logged. | Export test. | Not started |
| HOS-282 | Bulk-read anomaly alerts | Alert on unusual data access volume. | Anomaly alerts | Audit log service | P1 | M | Bulk export triggers alert. | Alert test. | Not started |
| HOS-283 | Rate-limit + anti-abuse hardening | Abuse playbooks for auth/API. | Hardening pass | Rate limiting | P1 | S | Abuse scenarios handled. | Abuse test. | Not started |
| HOS-284 | XSS/CSRF/SQLi prevention verification | Framework checklist + tests. | Security tests | Validation framework | P0 | M | Classic exploit suite blocked. | Exploit suite. | Not started |
| HOS-285 | File-upload security | Type sniffing, EXIF strip, scan hook. | Upload hardening | File upload service | P1 | M | Malicious uploads blocked. | Upload suite. | Not started |
| HOS-286 | Third-party security monitoring (design) | Subprocessor security registry. | Registry design | — | P2 | M | Directive #53 monitoring design. | Review. | Not started |
| HOS-287 | Sub-processor agreement templates | DPA/SCC-class template set (counsel). | Templates | Regulatory checklist | P2 | M | Counsel-reviewed templates. | Legal review. | Not started |
| HOS-288 | DPIA template + process | DPIA workflow for sensitive modules. | DPIA kit | Threat model v1 | P1 | M | DPIA completed for Protect module design. | DPIA review. | Not started |
| HOS-289 | Incident-response plan (security) | IR runbook with severity levels. | IR runbook | Threat model v1 | P1 | M | Tabletop exercise completed. | Tabletop. | Not started |
| HOS-290 | Breach-notification workflow | Notification templates + decision tree. | Notification kit | IR runbook | P1 | S | Timeline obligations mapped. | Legal review. | Not started |
| HOS-291 | Backup security | Encrypted backups + restore authorization. | Backup policy | Backup runbook | P1 | M | Unauthorized restore impossible. | Restore test. | Not started |
| HOS-292 | Retention schedule per entity | Legal-hold aware retention. | Retention matrix | Data-retention engine | P1 | M | Matrix approved by counsel. | Legal review. | Not started |
| HOS-293 | Right-to-erasure workflow | Erasure with audit markers. | Erasure service | Retention engine | P1 | L | Erasure verified across stores. | Erasure test. | Not started |
| HOS-294 | Data-portability pack | Machine-readable full export. | Portability pack | Export archive | P1 | L | Round-trip import clean. | Round-trip. | Not started |
| HOS-295 | Organization offboarding (data) | Full offboard: export, purge, certificate. | Offboard flow | Erasure service | P1 | L | Directive #52 instant offboarding + purge verified. | Offboard test. | Not started |
| HOS-296 | Staff security training kit | Awareness modules (phishing, device, field). | Training kit | — | P2 | M | Kit delivered; completion tracked. | Completion report. | Not started |
| HOS-297 | Phishing simulation policy | Ethical simulation guidelines. | Policy | Training kit | P3 | S | Policy approved. | Review. | Not started |
| HOS-298 | Secure-configuration baseline (app/host) | CIS-class checklist for stack. | Baseline checklist | Security baseline | P1 | M | Checklist enforced in CI. | Config audit. | Not started |
| HOS-299 | Pen-test procurement plan | Scope + vendor shortlist + budget. | Pen-test plan | IR runbook | P2 | M | Scope covers auth/isolation/sync. | Plan review. | Not started |
| HOS-300 | Vulnerability disclosure policy | security.txt + disclosure process. | VDP page | — | P2 | S | Policy published on site. | Publication. | Not started |
| HOS-301 | AI data-leakage prevention policy | No personal data to public providers; abstraction enforcement. | Policy + tests | AI abstraction design | P1 | M | Leak test suite passes. | Leak suite. | Not started |
| HOS-302 | Metadata minimization (telemetry) | Minimal telemetry; no location leakage. | Telemetry policy | Observability | P1 | S | Telemetry inventory published. | Inventory audit. | Not started |
| HOS-303 | Compliance evidence vault | Auto-collect audit/consent evidence for donors. | Evidence vault | Audit log service | P2 | L | Directive #96 automated evidence represented. | Evidence test. | Not started |
| HOS-304 | Certification-prep roadmap (honest) | SOC2/ISO prep items, no claims. | Prep roadmap | — | P3 | M | Preparation items listed; zero claims shipped. | Roadmap review. | Not started |
| HOS-305 | Privacy policy + data-handling explainer | Public privacy page aligned to actual behavior. | Privacy page | Retention matrix | P1 | M | Page matches implementation; counsel review. | Legal review. | Not started |

## Workstream 10 — Interoperability, AI & developer ecosystem (25 tasks)

| ID | Task | Description | Deliverable | Depends | Priority | Complexity | Acceptance | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| HOS-306 | IATI emitter v1 | Generate IATI 2.03-class activity XML from grants/ledger. | Emitter service | Grant lifecycle | P2 | L | Sample file validates against IATI schema. | Validator run. | Not started |
| HOS-307 | IATI version confirmation | Confirm current standard version from iatistandard.org. | Confirmation note | — | P1 | S | Version pinned with source+date. | Link check. | Not started |
| HOS-308 | HXL tagging layer | Hashtag schema for exports. | Tagging service | Export framework | P1 | M | HXL validation passes on sample exports. | HXL check. | Not started |
| HOS-309 | HDX publication workflow | License + privacy gates for public datasets. | Publication flow | HXL tagging | P2 | M | Privacy gate blocks PII datasets. | Gate test. | Not started |
| HOS-310 | ODK Central adapter | Import submissions via Central API. | Adapter | Feed-health registry | P2 | L | Round-trip with test server (CONFIGURATION REQUIRED until creds). | Adapter test. | Not started |
| HOS-311 | KoboToolbox adapter | Kobo API pull integration. | Adapter | ODK Central adapter | P2 | L | Same bar as ODK adapter. | Adapter test. | Not started |
| HOS-312 | DHIS2 Web API adapter (research+design) | Aggregate exchange design. | Design + stub | Feed-health registry | P2 | L | Design reviewed; no connection claims. | Design review. | Not started |
| HOS-313 | XLSForm interop | Import/export forms compatible with XLSForm conventions. | Form interop | Form builder | P2 | L | Round-trip on reference forms. | Interop test. | Not started |
| HOS-314 | GeoJSON/OSM toolchain | Import boundaries, export GeoJSON. | Geo toolchain | Boundaries service | P1 | M | QGIS opens our exports. | Tool test. | Not started |
| HOS-315 | OIDC identity federation | External IdP sign-in for staff. | Federation | Auth skeleton | P2 | L | OIDC flow tested against a public IdP. | Federation test. | Not started |
| HOS-316 | Mobile-money interface (design only) | Provider-agnostic disbursement interface. | Interface spec | — | P2 | M | Provider creds documented as CONFIGURATION REQUIRED. | Spec review. | Not started |
| HOS-317 | Cloud-drive integrations (design) | Drive/OneDrive/SharePoint/S3 org-level OAuth design. | Design doc | — | P3 | M | Directive Part 12 drive section covered. | Design review. | Not started |
| HOS-318 | Webhook event bus | Outbound webhooks with signing + retries. | Webhook service | Event core | P1 | M | Signature verified; delivery logged. | Webhook test. | Not started |
| HOS-319 | Public API v1 (read) | Scoped read API with keys. | API v1 | API conventions | P2 | L | Scope enforcement + rate limits. | API test. | Not started |
| HOS-320 | Developer docs portal | API refs, event schema, sync docs, SDK roadmap. | Docs portal | Public API v1 | P2 | L | Examples run against sandbox. | Doc example tests. | Not started |
| HOS-321 | SDK plan (JS first) | Client SDK scaffold + roadmap. | SDK scaffold | Public API v1 | P3 | L | Auth+events covered. | SDK tests. | Not started |
| HOS-322 | AI provider abstraction | Provider-neutral inference interface. | AI abstraction | AI provider-abstraction design | P2 | L | Two providers implementable; no hardcoding. | Interface test. | Not started |
| HOS-323 | AI assist: report drafting (gated) | Draft generation with source citations + human review. | Assist feature | AI abstraction | P3 | XL | Every numeric claim traceable to records. | Traceability test. | Not started |
| HOS-324 | AI OCR for paper ledgers | OCR pipeline for stamped ledgers (prototype). | Prototype | AI abstraction | P3 | XL | Accuracy threshold documented; human confirm. | OCR eval set. | Not started |
| HOS-325 | Voice-to-structured-data pipeline | Speech→form fields with confirmation (research→prototype). | Prototype | Voice-to-structured-data research | P3 | XL | Directive innovation #6 represented honestly. | Field pilot. | Not started |
| HOS-326 | Qualitative feedback synthesis (gated) | Theme clustering with human review. | Synthesis feature | AI abstraction | P3 | L | Themes cite source messages. | Traceability test. | Not started |
| HOS-327 | AI anomaly detection (DQ) | Data-quality anomaly flags. | DQ anomaly | Data-quality checker | P3 | L | Flag precision measured on eval set. | Eval set. | Not started |
| HOS-328 | Private/air-gapped inference path (research) | Local model serving options. | Research note | AI abstraction | P3 | L | Feasibility + limits documented. | Review. | Not started |
| HOS-329 | Protocol spec v1 (Humane Protocol) | Public event/schema spec + governance note. | Spec draft | Webhook event bus | P1 | L | Spec published on /protocol; versioned. | Spec review. | Not started |
| HOS-330 | Community governance draft | How external contributors steer the protocol. | Governance doc | Protocol spec v1 | P3 | S | Governance model published. | Review. | Not started |

## Workstream 11 — Testing, performance & reliability (25 tasks)

| ID | Task | Description | Deliverable | Depends | Priority | Complexity | Acceptance | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| HOS-331 | Test strategy + pyramid | Unit/integration/e2e ratios, coverage policy. | Strategy doc | — | P0 | S | Policy adopted in CI. | Policy review. | Not started |
| HOS-332 | Unit test baseline | Core domain logic covered. | Unit suite | Test strategy | P0 | M | Coverage ≥80% on domain packages. | Coverage report. | Not started |
| HOS-333 | API integration suite | Route contract tests. | API suite | API conventions | P0 | M | Every route has contract test. | CI gate. | Not started |
| HOS-334 | E2E happy paths (Playwright-class) | Signup→org→project→form→submit→dashboard. | E2E suite | App shell | P0 | L | Happy paths green in CI. | CI gate. | Not started |
| HOS-335 | Offline scenario E2E | Airplane-mode → restart → sync → reconcile. | Offline E2E | Sync endpoints | P0 | XL | Directive Pillar A scenario passes repeatedly. | E2E + device matrix. | Not started |
| HOS-336 | Sync stress tests | 500 queued events, flaky network simulation. | Stress suite | Sync endpoints | P1 | L | Zero loss; resumable under chaos. | Chaos run. | Not started |
| HOS-337 | Tenant-isolation security tests (CI) | Cross-org probes on every PR. | Security CI | Tenant isolation suite | P0 | L | Suite red-blocks on failure. | CI gate. | Not started |
| HOS-338 | Authz matrix tests | Role×route matrix auto-tested. | Matrix suite | RBAC engine | P0 | L | Every cell asserted. | CI gate. | Not started |
| HOS-339 | Performance budgets (field devices) | Perf tests on low-end device profile. | Perf suite | Field device profile | P1 | L | Interactions <2s on budget device. | Device lab. | Not started |
| HOS-340 | Load tests (API) | Throughput + soak tests. | Load suite | Load test event throughput | P1 | M | Targets met; regressions gated. | CI gate. | Not started |
| HOS-341 | Data-integrity property tests | Ledger invariants as properties. | Property suite | Event core | P1 | L | Invariants hold under random ops. | Property run. | Not started |
| HOS-342 | Recovery drills automation | Automated backup-restore verification. | Drill harness | Backup runbook | P1 | M | Monthly drill passes. | Drill report. | Not started |
| HOS-343 | Accessibility test suite | Automated a11y checks in CI. | A11y suite | A11y audit v1 | P1 | M | No critical violations in CI. | CI gate. | Not started |
| HOS-344 | Visual regression for key screens | Screenshot diffs on core flows. | Visual suite | Design-system packaging | P2 | M | Unexpected diffs gated. | Visual CI. | Not started |
| HOS-345 | Browser/device matrix | Chrome/Edge/Firefox/Safari + Android low-end. | Matrix doc + runs | E2E suite | P1 | M | Matrix documented per release. | Matrix run. | Not started |
| HOS-346 | Reliability SLOs | Uptime/error-rate targets + dashboards. | SLO doc | Observability | P1 | S | SLOs monitored. | Dashboard check. | Not started |
| HOS-347 | Incident drills (app-level) | Quarterly game days. | Drill log | IR runbook | P2 | M | Drill findings tracked to closure. | Retro. | Not started |
| HOS-348 | Fuzzing input handlers | Fuzz forms/API inputs. | Fuzz suite | Validation framework | P2 | M | No crashes/hangs. | Fuzz run. | Not started |
| HOS-349 | Migration test harness | Schema migration rehearsal on prod-like data. | Migration harness | Migration discipline | P1 | M | Migrations rehearsed before prod. | Rehearsal run. | Not started |
| HOS-350 | Contract tests for integrations | Adapter contract suites with mocks. | Contract suite | ODK Central adapter | P2 | M | Mocked contracts verified; live creds later. | Contract run. | Not started |
| HOS-351 | Chaos: network partition tests | Client-server partition behaviors. | Chaos suite | Sync stress tests | P2 | L | Graceful degradation verified. | Chaos run. | Not started |
| HOS-352 | Security regression suite | Exploit suite + header scans in CI. | Security CI | XSS/CSRF/SQLi tests | P0 | M | No regressions allowed. | CI gate. | Not started |
| HOS-353 | Performance regression CI | Budget checks per PR. | Perf CI | Query performance budgets | P1 | S | Budget violations gate. | CI gate. | Not started |
| HOS-354 | Release checklist automation | Pre-release gates assembled. | Release pipeline | Security regression suite | P0 | S | Checklist enforced by tooling. | Release run. | Not started |
| HOS-355 | UAT program with pilot orgs | Scenario scripts + feedback loop. | UAT kit | E2E suite | P2 | L | Pilot sign-off criteria defined. | UAT round. | Not started |

## Workstream 12 — Deployment, documentation & audit (25 tasks)

| ID | Task | Description | Deliverable | Depends | Priority | Complexity | Acceptance | Tests | Status |
|---|---|---|---|---|---|---|---|---|---|
| HOS-356 | Production deploy pipeline (app) | Vercel prod flow + env separation. | Pipeline | Repo skeleton | P0 | M | Preview→prod flow verified. | Deploy run. | Not started |
| HOS-357 | humaneos.vercel.app domain ops | Project association + domain verification. | Domain config | Deployment pipeline | P0 | S | Domain serves latest; no unrelated project touched. | URL check. | Not started |
| HOS-358 | Portfolio deploy ops | MuhammadWhiz project redeploy flow. | Pipeline | — | P0 | S | Portfolio prod verified post-change. | URL check. | Completed — Phase Zero deliverable |
| HOS-359 | Infrastructure docs | Regions, providers, credentials inventory (no secrets). | Infra doc | Deployment pipeline | P1 | S | Inventory complete; secrets referenced not embedded. | Doc audit. | Not started |
| HOS-360 | Runbook: routine ops | Deploy, rollback, hotfix procedures. | Runbook | Deployment pipeline | P0 | M | Rollback rehearsed. | Rollback drill. | Not started |
| HOS-361 | Runbook: data ops | Backup/restore/archive procedures. | Runbook | Backup runbook | P1 | S | Ops can execute without tribal knowledge. | Walkthrough. | Not started |
| HOS-362 | CHANGELOG discipline | Release notes per deploy. | Changelog | Deployment pipeline | P1 | S | Every prod change recorded. | Audit. | Not started |
| HOS-363 | README + architecture quickstart | Repo entry docs. | README | Infra docs | P0 | S | New engineer boots app in <1 day. | Onboarding test. | Not started |
| HOS-364 | Contributor guide | PR norms, ADR process, code of conduct. | Guide | README | P2 | S | Published. | Link check. | Not started |
| HOS-365 | Onboarding checklist (engineers) | Day-1/week-1 plan. | Checklist | README | P2 | S | Executed with next contributor. | Feedback. | Not started |
| HOS-366 | Status page / feed-health public view | Public statuses for public feeds. | Status view | Feed-health registry | P2 | M | Public feeds show real status. | Status test. | Not started |
| HOS-367 | Audit: Phase Zero deliverables | Verify docs, site, portfolio against session spec. | Audit report | All Phase Zero | P0 | S | All session deliverables verified with evidence. | Audit checklist. | Completed — Phase Zero deliverable |
| HOS-368 | Security review checkpoint (pre-MVP) | Internal review before Phase 2 beta. | Review report | Security CI | P1 | L | Findings triaged; criticals blocked. | Review board. | Not started |
| HOS-369 | Data-protection review checkpoint | Privacy review of Protect design. | Review report | DPIA kit | P1 | L | Sign-off recorded. | Review board. | Not started |
| HOS-370 | Accessibility certification prep (internal) | WCAG 2.2 AA internal audit cycle. | Audit cycle | A11y suite | P2 | M | AA target met on core flows. | Audit run. | Not started |
| HOS-371 | Performance audit (site) | Core Web Vitals for public site. | Perf report | Site scaffold | P1 | S | CWV green. | Lighthouse. | Not started |
| HOS-372 | SEO audit (site) | Crawlability, metadata, sitemap. | SEO report | SEO layer | P1 | S | Issues resolved. | Crawl. | Not started |
| HOS-373 | Cost review cadence | Monthly cost review vs model. | Cost report | Cost model | P1 | S | Deviations explained. | Finance review. | Not started |
| HOS-374 | Compliance calendar | GDPR/national obligations timeline. | Calendar | Regulatory checklist | P2 | M | Obligations tracked. | Legal review. | Not started |
| HOS-375 | Incident postmortem template | Blameless template + ritual. | Template | IR runbook | P1 | S | Used after first incident. | Retro. | Not started |
| HOS-376 | Docs portal for product users | Help center scaffold for future users. | Help portal | Developer docs | P3 | L | Core workflows documented. | Doc review. | Not started |
| HOS-377 | Training curriculum (org admins) | Admin training deck + videos (draft). | Training kit | Help portal | P3 | M | Draft reviewed by test org. | Feedback. | Not started |
| HOS-378 | Open-source strategy decision | What gets open-sourced when (Community Core). | Strategy doc | Access model | P2 | M | Decision documented with licensing. | Board review. | Not started |
| HOS-379 | Sustainability model | Funding/grants strategy for the initiative. | Strategy doc | Access model | P2 | M | Model documented. | Review. | Not started |
| HOS-380 | Phase Zero final report | Session deliverable report with verified URLs. | Final report | Audit Phase Zero | P0 | S | All 15 report items answered with evidence. | Link check. | Completed — Phase Zero deliverable |
