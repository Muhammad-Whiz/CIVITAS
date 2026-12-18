// Humanity OS — Master Research and Execution Plan (DOCX generator)
// Cover recipe R2 (Double-Rule Frame) + WR-2 palette per docx skill design-system.md
import {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle,
  Table, TableRow, TableCell, WidthType, ShadingType, TableLayoutType, PageBreak,
  TableOfContents, Footer, PageNumber, NumberFormat, SectionType, VerticalAlign,
} from "docx";
import fs from "fs";

const TASKS = JSON.parse(fs.readFileSync("/home/z/my-project/docs/roadmap/HUMANITY-OS-380-TASKS.json", "utf8")).tasks;

// ── palette WR-2 (Retro Green) ──────────────────────────────────────────────
const P = {
  bg: "F4F1E9", primary: "2A4A3A", accent: "C89F62",
  cover: { titleColor: "2A4A3A", subtitleColor: "606060", metaColor: "707070", footerColor: "A0A0A0" },
  table: { headerBg: "2A4A3A", headerText: "FFFFFF", accentLine: "2A4A3A", innerLine: "DDD6C4", surface: "F1EFE6" },
};
const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: NB, bottom: NB, left: NB, right: NB };
const allNoBorders = { top: NB, bottom: NB, left: NB, right: NB, insideHorizontal: NB, insideVertical: NB };

// ── helpers (from design-system.md) ─────────────────────────────────────────
function splitTitleLines(title, charsPerLine) {
  if (title.length <= charsPerLine) return [title];
  const words = title.split(" ");
  const lines = []; let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > charsPerLine && cur) { lines.push(cur.trim()); cur = w; }
    else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  if (lines.length > 1 && lines[lines.length - 1].length <= 2) { const last = lines.pop(); lines[lines.length - 1] += " " + last; }
  return lines;
}
function calcTitleLayout(title, maxWidthTwips, preferredPt = 40, minPt = 24) {
  // latin chars ~ 0.55 x CJK width
  const charWidth = (pt) => pt * 20 * 0.62;
  const charsPerLine = (pt) => Math.floor(maxWidthTwips / charWidth(pt));
  let titlePt = preferredPt, lines;
  while (titlePt >= minPt) {
    const cpl = charsPerLine(titlePt);
    if (cpl < 2) { titlePt -= 2; continue; }
    lines = splitTitleLines(title, cpl);
    if (lines.length <= 3) break;
    titlePt -= 2;
  }
  if (!lines || lines.length > 3) { lines = splitTitleLines(title, charsPerLine(minPt)); titlePt = minPt; }
  return { titlePt, titleLines: lines };
}

function buildCoverR2(config) {
  const padL = 1400, padR = 1400;
  const { titlePt, titleLines } = calcTitleLayout(config.title, 11906 - padL - padR, 40, 24);
  const titleSize = titlePt * 2;
  const thickBorder = { style: BorderStyle.SINGLE, size: 18, color: P.accent, space: 20 };
  const children = [];
  children.push(new Paragraph({ indent: { left: padL - 400, right: padR - 400 }, spacing: { before: 1200, after: 200 }, border: { top: thickBorder }, children: [] }));
  children.push(new Paragraph({ spacing: { before: 1600 } }));
  if (config.englishLabel) children.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 500 },
    children: [new TextRun({ text: config.englishLabel.split("").join("  "), size: 18, color: P.accent, font: { ascii: "Georgia" }, characterSpacing: 40 })],
  }));
  for (let i = 0; i < titleLines.length; i++) children.push(new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: i < titleLines.length - 1 ? 80 : 300, line: Math.ceil(titlePt * 23), lineRule: "atLeast" },
    children: [new TextRun({ text: titleLines[i], size: titleSize, bold: true, color: P.cover.titleColor, font: { ascii: "Georgia" } })],
  }));
  if (config.subtitle) children.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 400 },
    children: [new TextRun({ text: config.subtitle, size: 26, color: P.cover.subtitleColor, font: { ascii: "Georgia" }, italics: true })],
  }));
  children.push(new Paragraph({ spacing: { before: 1100 } }));
  for (const line of (config.metaLines || [])) children.push(new Paragraph({
    alignment: AlignmentType.CENTER, spacing: { after: 100, line: Math.ceil(18 * 23), lineRule: "atLeast" },
    children: [new TextRun({ text: line, size: 32, color: P.cover.metaColor, font: { ascii: "Georgia" } })],
  }));
  children.push(new Paragraph({ spacing: { before: 1700 } }));
  children.push(new Paragraph({
    alignment: AlignmentType.CENTER, indent: { left: padL - 400, right: padR - 400 }, spacing: { before: 200 },
    border: { bottom: thickBorder },
    children: [new TextRun({ text: config.footerRight || "", size: 18, color: P.cover.footerColor, font: { ascii: "Georgia" } })],
  }));
  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE }, layout: TableLayoutType.FIXED, borders: allNoBorders,
    rows: [new TableRow({ height: { value: 16838, rule: "exact" }, children: [new TableCell({ shading: { type: ShadingType.CLEAR, fill: P.bg }, borders: noBorders, children })] })],
  })];
}

// ── body helpers ─────────────────────────────────────────────────────────────
const BODY = { ascii: "Georgia", eastAsia: "SimSun" };
const H = { ascii: "Georgia" };
function h1(t) { return new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 360, after: 160 }, children: [new TextRun({ text: t, color: P.primary, size: 32, bold: true, font: H })] }); }
function h2(t) { return new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 }, children: [new TextRun({ text: t, color: P.primary, size: 26, bold: true, font: H })] }); }
function p(runs, opts = {}) {
  const ch = (typeof runs === "string") ? [new TextRun({ text: runs, size: 21, font: BODY })] : runs;
  return new Paragraph({ spacing: { line: 312, after: 120 }, ...opts, children: ch });
}
function b(t) { return new TextRun({ text: t, size: 21, bold: true, font: BODY }); }
function r(t) { return new TextRun({ text: t, size: 21, font: BODY }); }
function bullet(t, level = 0) { return new Paragraph({ spacing: { line: 312, after: 60 }, bullet: { level }, children: [new TextRun({ text: t, size: 21, font: BODY })] }); }
function mono(t) { return new TextRun({ text: t, size: 19, font: { ascii: "Consolas" }, color: "444444" }); }
function tableNote(t) { return new Paragraph({ keepNext: true, spacing: { before: 160, after: 80 }, children: [new TextRun({ text: t, size: 20, bold: true, color: P.primary, font: H })] }); }
function mkTable(headers, rows, widths) {
  const mkCell = (text, isHeader, w) => new TableCell({
    width: { size: w, type: WidthType.PERCENTAGE },
    shading: { type: ShadingType.CLEAR, fill: isHeader ? P.table.headerBg : "FFFFFF" },
    margins: { top: 80, bottom: 80, left: 100, right: 100 },
    verticalAlign: VerticalAlign.CENTER,
    children: [new Paragraph({ spacing: { line: 276 }, children: [new TextRun({ text: String(text), size: isHeader ? 19 : 18, bold: isHeader, color: isHeader ? P.table.headerText : "222222", font: { ascii: "Arial" } })] })],
  });
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE }, layout: TableLayoutType.FIXED,
    borders: { top: { style: BorderStyle.SINGLE, size: 6, color: P.table.accentLine }, bottom: { style: BorderStyle.SINGLE, size: 6, color: P.table.accentLine }, left: NB, right: NB, insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: P.table.innerLine }, insideVertical: { style: BorderStyle.SINGLE, size: 4, color: P.table.innerLine } },
    rows: [
      new TableRow({ tableHeader: true, cantSplit: true, children: headers.map((t, i) => mkCell(t, true, widths[i])) }),
      ...rows.map((row, ri) => new TableRow({ cantSplit: true, children: row.map((t, i) => { const c = mkCell(t, false, widths[i]); return c; }) })),
    ],
  });
}

// ── 25 body sections ─────────────────────────────────────────────────────────
const body = [];
const A = body.push.bind(body);

// 1. Executive summary
A(h1("1. Executive Summary"));
A(p("Humanity OS is a proposed unified, field-first humanitarian operating system that connects field data collection, beneficiary identity, protection casework, grants, multi-currency finance, supply chain, MEAL, inter-agency coordination and disaster intelligence under one offline-first, data-sovereign architecture. This document is the Phase Zero deliverable of that initiative: the industry research, the evidence-based competitor analysis, the recommended architecture, and an exact 380-task execution roadmap."));
A(p([r("The core finding of Phase Zero research is structural: the humanitarian technology market is served by excellent point solutions (KoboToolbox and ODK for collection, DHIS2 for national health analytics, ActivityInfo for indicator aggregation, CommCare for frontline casework) and by heavyweight enterprise back-offices (SAP, NetSuite, Microsoft Dynamics, Salesforce). "), b("No documented product spans the full operational arc under one roof."), r(" Organizations bridge the gap with spreadsheets, manual re-entry and disconnected portals. Humanity OS aims at that integration layer, with sovereignty and offline operations as first-class requirements rather than afterthoughts.")]));
A(p([r("Current status is honest and public: "), b("Humanity OS is at Research & Development."), r(" A public website (https://humaneos.vercel.app) communicates the vision, the problem, the planned architecture and the roadmap, explicitly labelled COMING SOON. No application software has been built; 43 of the 380 tracked tasks are genuinely complete (research, architecture baseline, design tokens, public site, this plan), and 337 are not started. Progress will be reported only from verified deliverables.")]));

// 2. Vision and mission
A(h1("2. Humanity OS Vision and Mission"));
A(p([b("Mission: "), r("build a unified, field-first humanitarian operating system that connects the people, data, resources and decisions behind humanitarian response, so aid reaches people faster, money stays accountable, and affected communities are treated with dignity.")]));
A(p([b("Vision: "), r("infrastructure that can eventually serve organizations operating across countries, disaster zones, refugee camps, remote communities and complex humanitarian environments, with the engineering discipline expected of international institutional platforms, earned step by step and never claimed prematurely.")]));
A(p("Five non-negotiables govern every decision: (1) offline operations, not offline marketing claims; (2) protection data isolated beyond all other data; (3) no fabricated data, dashboards, partnerships or certifications, ever; (4) AI never autonomously decides who deserves food, shelter, medical care or protection; (5) development status is reported honestly, in public."));

// 3. Existing problems
A(h1("3. The Humanitarian Sector's Existing Problems"));
A(p("Phase Zero frames the problem space in three layers. The first layer is fragmentation: the average NGO runs a collection platform, one or more spreadsheets per department, a finance system chosen by HQ, several donor portals and at least one messaging app as the real operational glue. The second layer is connectivity reality: fieldwork happens where networks fail, and most back-office tooling stops at the office door. The third layer is trust: data about displaced people, children and survivors is sensitive in ways ordinary SaaS never contemplates, and hostile actors include governments."));
A(p("The original project specification formalizes this as 100 operational problems (field collection through inter-agency crisis response) plus 100 innovation gaps (from the upward-reporting trap to sovereign infrastructure dependency), preserved verbatim in the source requirements document and mapped at domain level in the traceability matrix. Representative operational problems include offline surveys with skip logic and GPS geotagging (1-12), duplicate detection and granular consent in beneficiary registration (13-22), strict-RBAC protection casework (23-32), multi-currency accounting with burn-rate monitoring (43-52), FEFO warehousing and last-mile custody (53-62), and closed-loop community feedback (63-72)."));
A(p("Research-verified context for these problems: the dominant collection tools are form-centred rather than operations-centred (ODK and KoboToolbox documentation portals); national health platforms are deliberately vertical (DHIS2); M&E databases assume connectivity or partial offline designs (ActivityInfo); and enterprise ERPs price and behave like office software. None of these observations is a criticism of the products; they are scope boundaries, documented in the competitor analysis."));

// 4. Research findings
A(h1("4. Research Findings and Evidence"));
A(p("Phase Zero research was conducted on 2026-11-15 using primary sources wherever reachable, with every claim classified as VERIFIED-LIVE (fetched with response body), REACH-VERIFIED (HTTP 200), BLOCKED-SANDBOX (bot-blocked or network-blocked; content known from documented material, flagged for re-verification) or WORKING-KNOWLEDGE (documented public material, to re-verify before external citation). The full registry with URLs and access dates is in RESEARCH-SOURCES.md."));
A(bullet("Live-feed verification: the USGS earthquake GeoJSON summary feed returned a valid response (API 2.8.2, 42 events, magnitude and place fields) during the session, proving the disaster-intelligence layer can be built on genuinely live public data."));
A(bullet("Standards verified reachable: IATI (iatistandard.org), HDX (data.humdata.org), HXL (hxl.humanitarianresponse.info), Core Humanitarian Standard, IASC, ICRC data-protection handbook, ODK documentation, DHIS2, ActivityInfo, CommCare, Turso/libSQL docs, GIBS, GDACS, ReliefWeb."));
A(bullet("Technology compatibility question resolved into a gated design: Turso/libSQL is viable as an edge-sync candidate but its sync maturity requires a Phase 1 spike with an explicit Go/No-Go gate; CRDTs are appropriate for document-class entities but not for constrained financial entities; browser storage eviction on iOS is a real, documented risk requiring an export safety valve."));
A(bullet("Sector guidance absorbed into design rules: the ICRC Handbook on Data Protection in Humanitarian Action and OCHA data-responsibility principles translate directly into consent modelling, sensitivity classification and aggregation thresholds; the Core Humanitarian Standard's nine commitments map to product modules (feedback, duty of care, audit evidence)."));
A(p("What the research deliberately did not do: claim partnerships, assert market share numbers, repeat marketing claims, or declare incumbent products incapable. Every differentiation claim in section 6 traces to a documented scope boundary or is marked as an assumption to be validated with field interviews (roadmap task HOS-016)."));

// 5. Competitor analysis
A(h1("5. Competitor Analysis and Comparison Matrix"));
A(p("The full analysis is COMPETITOR-ANALYSIS.md. The condensed capability matrix below classifies published scope, not product quality. A filled circle means strong documented fit, a half circle partial or adjacent coverage, an empty circle outside published scope."));
A(tableNote("Table 5-1 · Capability coverage across documented product scope"));
A(mkTable(
  ["Capability class", "Kobo/ODK", "CommCare", "DHIS2", "ActivityInfo", "ERP/CRM", "Primero", "Humanity OS (planned)"],
  [
    ["Offline form collection", "●", "●", "◐", "◐", "○", "◐", "● planned"],
    ["Case/protocol management", "○", "●", "◐", "○", "○", "●", "● planned"],
    ["Beneficiary ID/consent/dedup", "○", "◐", "○", "○", "◐", "◐", "● planned"],
    ["Multi-currency ledger", "○", "○", "○", "○", "●", "○", "● planned"],
    ["Grants/logframe/budget linkage", "○", "○", "◐", "◐", "◐", "○", "● planned"],
    ["Supply chain/warehousing", "○", "○", "○", "○", "●", "○", "● planned"],
    ["MEAL aggregation/indicators", "◐", "◐", "●", "●", "◐", "◐", "● planned"],
    ["IATI/HXL/HDX interoperability", "◐", "○", "◐", "◐", "◐", "○", "● planned native"],
    ["Sovereign/self-host deployment", "●", "◐", "●", "◐", "●", "◐", "● planned"],
    ["Field-first low-literacy UX", "◐", "◐", "○", "○", "○", "◐", "● planned"],
  ],
  [22, 11, 11, 11, 12, 11, 11, 11],
));
A(p("Reading of the matrix: the world has strong point solutions and strong back-offices, but the integrating layer between them is manual. That is the gap Humanity OS addresses, coexisting with rather than replacing the vertical leaders, whose formats and APIs (XLSForm, DHIS2 Web API, HXL, IATI, HDX) are integration targets, not competitors."));

// 6. Opportunities and differentiation
A(h1("6. Verified Opportunities and Differentiation"));
A(p("Five structural opportunities survive the evidence test: (1) no single documented system of record spans collection, beneficiary identity, protection, finance, grants, supply and MEAL; (2) operations do not run offline beyond form filling; (3) beneficiary-facing accountability (closed-loop feedback, dignity-first consent) is rarely a product primitive; (4) sovereignty is an afterthought in most unified tooling; (5) enterprise economics exclude grassroots organizations, whose free options cover collection only."));
A(p("Differentiation is therefore stated as design commitments, not achievements: field-first execution (offline approvals, stock movements and case actions, not just offline forms); an event-sourced ledger from which finance, donor and audit reporting derive without re-keyed numbers; interoperability by default with the sector's open standards; a sovereignty ladder from managed cloud to self-hosted deployment; a Free Community Core for eligible grassroots organizations; and a publicly honest development doctrine in which every displayed datum carries source, freshness and status, and simulated data is permanently watermarked."));
A(p("Anti-differentiators are recorded with equal clarity: Humanity OS does not claim to out-analyze DHIS2 at national health scale, does not promise ERP replacement on any timeline, and claims no security certification, partnership or adoption statistic of any kind."));

// 7. Product scope and modules
A(h1("7. Complete Product Scope and Module Descriptions"));
A(p("The product suite (original specification Part 7) comprises twelve modules sharing one identity, data and permission model. Every module is a planned capability; none is built."));
A(tableNote("Table 7-1 · The twelve Humane modules"));
A(mkTable(
  ["Module", "Scope (planned)", "Phase"],
  [
    ["Humane Field", "Offline surveys, assessments, GPS, multimedia, multilingual and voice capture, shared-device workflows", "Phase 1-2"],
    ["Humane ID", "Beneficiary profiles, households, dedup, portable credentials, granular consent; biometrics optional and consent-governed", "Phase 2-3"],
    ["Humane Protect", "Confidential protection cases, safeguarding, referrals, restricted notes, supervised workflows, stricter isolation domain", "Phase 3"],
    ["Humane Grants", "Grant lifecycles, donors, proposals, logframes, budgets, compliance, approvals", "Phase 2-3"],
    ["Humane Ledger", "Multi-currency accounting, cost centers, approvals, reconciliation, audit trails", "Phase 2-4"],
    ["Humane Supply", "Procurement, tendering, warehouses, FEFO, fleet, assets, last-mile custody", "Phase 2-4"],
    ["Humane Pulse", "MEAL, indicators, outcome measurement, data quality, dashboards", "Phase 2-4"],
    ["Humane People", "HR, volunteers, deployment readiness, training, wellbeing, handovers", "Phase 3+"],
    ["Humane Connect", "Inter-agency messaging, referrals, coordination, community feedback, integrations", "Phase 3+"],
    ["Humane Intelligence", "Evidence-grounded AI assistance, OCR, translation, forecasting, retrieval", "Phase 4+"],
    ["Humane Command", "Unified overview, incident management, crisis response, emergency coordination", "Phase 3+"],
    ["Humane Protocol", "Open schemas, developer APIs, event specs, self-hosting", "Phase 3+"],
  ],
  [16, 62, 22],
));

// 8. Architecture
A(h1("8. Proposed Architecture"));
A(p("The architecture (ADR-001..007 and strategy document 02) is layered: presentation (public site, application PWA, future field clients); application (organization/workspace/project graph, RBAC+ABAC engine, approval workflows); the twelve modules; an append-only, hash-chained event ledger as the operational core; the data tier (Postgres system of record, Turso/libSQL as gated edge-sync candidate, IndexedDB and optional SQLite-WASM locally, region-pinned object storage); the sync engine (resumable push/pull, CRDT for documents, deterministic reconciliation for constrained entities); the interoperability bus (IATI, HXL, HDX, ODK, DHIS2, GeoJSON, OIDC); and the intelligence layer (verified disaster feeds with health registry, provider-abstracted AI)."));
A(p("Two flows deserve emphasis. The field flow: an offline form submission becomes a local event, queued and resumably pushed, validated server-side, written to the ledger, and only then reflected in dashboards and MEAL aggregates. The money flow: a request moves through an approval workflow into a hash-chained ledger event, projects onto budgets, and produces donor reports including IATI XML — numbers are derived from events, never re-keyed. Corrections to financial history are compensating events; silent edits are impossible by construction."));

// 9. Cloud-first & offline-first
A(h1("9. Cloud-First and Offline-First Strategy"));
A(p("The correct model, per the original specification, is cloud-connected, local-first and sovereign-capable. The cloud tier (managed Postgres plus object storage) is the system of record and collaboration fabric. The local tier (IndexedDB, optionally SQLite-WASM/OPFS) carries full working state for authorized data, so a field worker can create, edit, validate and preserve records entirely offline. Synchronization is resumable and idempotent; conflicts split into two classes (ADR-002): document-class entities merge through CRDTs, constrained entities reconcile deterministically server-side, and rejected offline events become auditable compensating events."));
A(p("Honest limits are part of the design: iOS may evict local storage under pressure, background sync is unavailable on Safari, and device clocks drift — each has a designed mitigation (export safety valve, open-time sync UX, server-authoritative timestamps) and none of these limits is hidden from users. The directive's own warning is adopted as doctrine: fake offline support that only caches a homepage is a failure, and the acceptance test for offline claims is the full airplane-mode scenario: create, kill app, restart device, reconnect, verify integrity and reconciliation."));

// 10. Database comparison
A(h1("10. Database and Storage Architecture Comparison"));
A(tableNote("Table 10-1 · Storage options evaluated"));
A(mkTable(
  ["Store", "Role", "Strengths", "Limits / gates"],
  [
    ["PostgreSQL (managed)", "System of record", "Relational integrity, RLS, mature tooling, PITR", "Latency at global edge; managed via regions"],
    ["Turso / libSQL", "Edge-sync candidate", "SQLite-compatible replicas, edge latency, embedded model", "Sync maturity not yet proven — Phase 1 Go/No-Go spike (HOS-123)"],
    ["IndexedDB", "Browser-local persistence", "Universal, durable key-value/document store", "Query limitations; eviction pressure on iOS"],
    ["SQLite WASM + OPFS", "Optional local relational", "Real SQL offline; OPFS persistence in modern browsers", "Browser matrix risk; memory limits"],
    ["Object storage (S3-compatible)", "Media, evidence, exports", "Cheap, signed URLs, region-pinnable", "Consistency model; lifecycle policy needed"],
    ["CRDT document stores", "Merge layer", "Conflict-free document merge", "No relational constraint resolution — excluded from ledger class"],
  ],
  [18, 16, 34, 32],
));
A(p("Decision: Postgres is the record; Turso proceeds only if the Phase 1 spike proves replica sync at field scale; IndexedDB is the baseline local store with SQLite-WASM as an enhancement track; object storage carries media with checksummed, resumable uploads."));

// 11. Security & privacy
A(h1("11. Security and Privacy Architecture"));
A(p("The threat model (SECURITY-THREAT-MODEL.md) treats hostile state actors, malicious insiders and stolen devices as first-class adversaries, because a breach can expose displaced people, children, survivors and field staff. Fifteen threat classes from the original specification are mapped to control intent and to honest residual risk. Baseline controls: passkeys-first authentication with Argon2id fallback, MFA-ready architecture, server-side RBAC+ABAC on every path, strict tenant isolation verified by an automated cross-organization attack suite, encryption in transit and at rest, short-lived tokens with server-side revocation, comprehensive audit logging with bulk-read anomaly alerts, CSP/HSTS headers, dependency scanning and secrets never in client bundles."));
A(p("Protection data (GBV, child welfare) sits in a stricter isolation domain with caseworker-only roles, supervised handovers, pseudonymization, no bulk export and a dedicated audit stream; the acceptance test is that a warehouse administrator cannot read protection notes by construction. Consent is granular, revocable and event-recorded. Remote revocation of an offline device is documented as impossible; duress PINs and cryptographic shredding are research topics, not shipped claims. No certification (SOC 2, ISO 27001) is claimed anywhere; preparation tasks exist and are labelled as preparation."));

// 12. Interoperability
A(h1("12. Interoperability and External Integrations"));
A(p("Integration follows ADR-005: emit the sector's open standards, respect its platforms, never invent an API, and never claim a connection that is not tested. Design targets: IATI activity/transaction XML emission from grants and ledger; HXL hashtags on exported datasets; HDX publication behind privacy gates; ODK Central and KoboToolbox submission adapters; DHIS2 Web API exchange; GeoJSON/OSM as the spatial interchange; OIDC federation for staff identity; provider-documented mobile-money interfaces held at CONFIGURATION REQUIRED until credentials and contracts exist; official cloud-drive APIs for optional organizational storage."));
A(p("Every external feed carries a registry entry — provider, documentation URL, authentication, credentials required, rate limits, licensing, freshness, error handling, fallback — and a status from the doctrine set PLANNED, CONFIGURATION REQUIRED, CONNECTED, WORKING, DEGRADED, UNAVAILABLE. Cached data is labelled cached; simulated data is watermarked; fabricated data is prohibited by ADR-006."));

// 13. AI
A(h1("13. AI Capabilities and Their Limitations"));
A(p("Planned AI capabilities (Humane Intelligence) include multilingual translation, voice transcription and voice-to-structured-data, OCR for stamped paper ledgers, report drafting, qualitative feedback synthesis, data-quality anomaly detection, forecasting and retrieval — all behind a provider abstraction so organizations can choose cloud, private or local inference, and none hardcoded to one vendor."));
A(p("Limitations are constitutional: AI never autonomously determines eligibility for food, shelter, medical care or protection; every generated report separates source data from AI interpretation; numerical claims must trace to database records; evidence grounding and uncertainty indicators are required UI elements; personal data never reaches public AI providers (tested by a leak suite). The capability list stays deliberately narrow: what improves humanitarian work, not what demos well."));

// 14. Disaster intelligence
A(h1("14. Disaster Intelligence and Real-Time Data Strategy"));
A(p("The crisis-intelligence layer builds on legitimately live public sources. During Phase Zero the USGS earthquake feed was fetched live (valid GeoJSON, 42 events, 2026-11-15); GDACS, ReliefWeb, NASA GIBS, Copernicus EMS and NASA FIRMS were verified reachable or documented as credential-requiring, each with a registry entry. The UX target is a premium map with searchable events, geographic, time and severity filters, event detail panels with source attribution and freshness, historical views and an alert-subscription architecture."));
A(p("Three rules protect the product's soul: no fabricated earthquake counts, disaster alerts, satellite imagery or statistics — ever; beneficiary and staff exact locations never render on public maps; and simulated scenarios (the future /demo sandbox) are permanently and visibly watermarked SIMULATED. A dashboard with false information is a failure by the original specification's own definition."));

// 15. Roles
A(h1("15. User Roles and Permissions"));
A(p("The authorization model is RBAC + ABAC enforced server-side. Roles span executive, finance, grant management, procurement, warehouse, field enumeration, MEAL, caseworker, protection supervisor, coordinator and admin, composed with attributes (organization, workspace, project, site, sensitivity). The tenancy graph — organizations to workspaces to country and regional offices to projects to teams to users — scopes every query. Special rules: protection-case access is caseworker-only with supervisory approvals; bulk export requires explicit authorization and is watermarked and logged; exact beneficiary locations are restricted attributes; offboarding revokes sessions and access immediately."));

// 16. UI/UX
A(h1("16. UI/UX and Design Direction"));
A(p("The public identity is institutional, humanitarian and technologically serious: deep field-ink green, ivory paper, sage and brass accents, editorial serif display with a humanist sans and a technical mono, hairline borders, generous spacing, restrained purposeful motion that respects reduced-motion preferences. It shares a typography philosophy and complementary palette with the founder's portfolio while remaining an independent institutional brand."));
A(p("Product UX targets (roadmap workstream 3 and 16 tasks) extend the same system into the application: role-aware navigation so a field worker on a low-cost Android device sees a narrow, iconic, low-literacy-capable surface while a headquarters finance director gets dense tables; WCAG 2.2 AA as the accessibility floor; keyboard navigation; clear error states; consistent terminology; multilingual and RTL readiness."));

// 17. MVP
A(h1("17. MVP Definition and Development Priorities"));
A(p("The MVP is the smallest system where field and back-office share one real data model: organization and role management; beneficiary and household registration with dedup and consent; XLSForm-class assessment forms with GPS and multimedia running fully offline; the document-class sync engine; inventory and warehouse basics with FEFO; procurement requests with approvals; grant, budget and expense records with cost centers; map-placed operational incidents; audit logs and the organizational dashboard; and the public crisis panel fed by verified live feeds only."));
A(p("Explicitly excluded from the MVP: biometrics, mobile-money disbursement, the IATI emitter, AI features, CRDT mesh, desktop clients and the protection module — the last because it deserves complete threat modelling before a line of code. The MVP acceptance bar: the airplane-mode scenario passes end to end; tenant-isolation tests pass; zero fabricated data anywhere; and a real organization could run one distribution cycle in it."));

// 18. Long-term roadmap
A(h1("18. Long-Term Product Roadmap"));
A(tableNote("Table 18-1 · Phase plan"));
A(mkTable(
  ["Phase", "Focus", "Exit gate (summary)"],
  [
    ["0 — Research, plan, launch (this session)", "Ecosystem research, architecture baseline, 380-task roadmap, DOCX, public site, portfolio", "Deliverables verified and deployed (done 2026-11-15)"],
    ["1 — Foundation", "Auth, orgs, permissions, event core, DB spike, design system v1, security baseline", "Spike Go/No-Go; isolation suite green"],
    ["2 — MVP build", "MVP per section 17; crisis map on verified feeds; demo sandbox (SIMULATED-marked)", "MVP acceptance bar passed"],
    ["3 — Field pilots + protection", "Humane Protect hardening, pilot NGO onboarding, regional residency, IATI emitter v1", "First pilot distribution cycle in production"],
    ["4 — Integrations + finance depth", "DHIS2/ODK adapters, mobile-money interface, multi-currency depth, AI behind abstraction", "Adapter contract suites green"],
    ["5 — Scale + sovereignty", "Desktop clients (Tauri candidate), local server, org-held keys research, mesh experiments", "Self-host path documented and tested"],
    ["6+ — Ecosystem", "Contributors, certification prep (honest gates), sustainability", "Community governance live"],
  ],
  [22, 46, 32],
));
A(p("Gate rule: phases close on acceptance criteria, never on calendar pressure."));

// 19. Infrastructure
A(h1("19. Infrastructure and Hosting Requirements"));
A(p("Phase Zero infrastructure: Vercel for the public site and (in later phases) the application edge; managed PostgreSQL with automated backups and point-in-time recovery; S3-compatible object storage with region-selectable buckets; CI on GitHub with preview deployments; error tracking and structured logs. Sovereignty requirements shape all of it: Vercel is the application edge only, the data plane is designed to migrate to single-tenant regional deployments, local servers and eventually research-stage air-gapped profiles (ADR-007), and the open protocol exists partly so that exit is credible."));

// 20. Costs
A(h1("20. Estimated Operating Costs and Scaling Considerations"));
A(p("Indicative Phase Zero-to-MVP monthly costs at list-price scale: hosting 0-20 USD, managed Postgres 0-25 USD, object storage under 5 USD, monitoring 0-25 USD — i.e., under 100 USD/month until pilot scale. These are estimates from public pricing pages marked WORKING-KNOWLEDGE; a cost model spreadsheet is roadmap task HOS-024. The scaling consideration that matters is structural: the Free Community Core multiplies cost by organization, not by user, so the model meters and caps usage per org (task HOS-318) and reviews cost monthly against the model (task HOS-366)."));

// 21. Testing
A(h1("21. Testing and Quality Assurance Strategy"));
A(p("Testing follows the roadmap's dedicated workstream (tasks HOS-331 to HOS-355): a test pyramid with a unit baseline at 80 percent coverage on domain packages, API contract tests on every route, end-to-end happy paths, the offline scenario as an automated E2E, sync stress under chaos networking, tenant-isolation and authorization-matrix suites in CI on every pull request, accessibility and visual regression suites, performance budgets enforced per device profile and per query, property-based ledger invariants, automated backup-restore drills, and a release checklist assembled by tooling rather than memory. Security regression and dependency scanning gate every release."));

// 22. Deployment & maintenance
A(h1("22. Deployment and Maintenance Strategy"));
A(p("Deployment discipline: versioned, reversible-flagged schema migrations; preview environments for every change; production promotion only through the release pipeline; documented rollback rehearsed by drill; changelog per deploy; runbooks for routine operations, data operations and incident response; public feed-health status; and a monthly cost review. Maintenance includes quarterly incident drills, annual disaster-recovery exercises and phase-gate reviews of the ADR set."));

// 23. Risks
A(h1("23. Risks, Dependencies and Unresolved Questions"));
A(p("The live register (TECHNICAL-RISK-REGISTER.md) tracks fifteen risks; the top five: Turso sync maturity insufficient (mitigation: spike with fallback), iOS storage eviction destroying offline data (export safety valve, native shell later), wrong financial merges from a naive CRDT (hybrid ADR-002 with compensating events), scope explosion across twelve modules (MVP definition and gate discipline), and accidental display of simulated data as live (feed-status doctrine and watermarking). Dependencies: USGS/GDACS/ReliefWeb feed stability, Turso roadmap, pilot-organization availability, legal counsel for data-protection review, and funding for pen-testing and certification preparation."));
A(p("Unresolved questions carried forward honestly: the exact CRDT library for document merge (spike output); the economic ceiling of the Community Core tier; the legal shape of biometric readiness; the viability of mesh synchronization in the field; and the governance model for the open protocol. Each is a named task, not a buried assumption."));

// 24. Stack
A(h1("24. Recommended Technology Stack with Reasons"));
A(tableNote("Table 24-1 · Recommended stack"));
A(mkTable(
  ["Layer", "Choice", "Reason"],
  [
    ["Frontend", "Next.js 16, React 19, TypeScript, Tailwind CSS 4", "Proven by the founder's production systems; static-first public pages; App Router APIs"],
    ["Local persistence", "IndexedDB (+ SQLite WASM/OPFS track)", "Universal durability; real SQL offline where browsers allow"],
    ["Record database", "Managed PostgreSQL", "Integrity, RLS, PITR; managed ops at MVP scale"],
    ["Edge sync", "Turso/libSQL (gated spike)", "SQLite-compatible replicas fit the field model; fallback pre-planned"],
    ["Media", "S3-compatible object storage", "Signed URLs, region pinning, cheap at scale"],
    ["Jobs", "pg-boss on Postgres", "One fewer system to operate at this scale"],
    ["Maps", "MapLibre GL + OSM data", "Open licensing, vector styling, no vendor lock"],
    ["Auth", "WebAuthn/passkeys + Argon2id, OIDC federation", "Strongest practical staff auth; federation for institutions"],
    ["Sync", "CRDT (documents) + deterministic reconciliation (ledger)", "Correct by construction where money and lives are involved"],
    ["AI", "Provider-neutral abstraction", "Cloud, private or local inference without re-architecture"],
    ["CI/CD", "GitHub + Vercel previews", "Reviewable deployments; secrets stay server-side"],
  ],
  [16, 34, 50],
));

// 25. Timeline
A(h1("25. A Realistic Execution Timeline"));
A(p("Sequencing follows the phase plan and the 380-task roadmap, with gates rather than dates as the unit of truth. Indicative durations assuming one senior engineer plus part-time specialists: Phase 1 foundation, six to eight weeks; Phase 2 MVP build, twelve to sixteen weeks; Phase 3 pilots and protection, eight to twelve weeks per pilot cycle; Phase 4 integrations and finance depth, ten to fourteen weeks; Phase 5 scale and sovereignty, ongoing with quarterly increments. The honest critical path is the sync engine and its test suite: nothing above Phase 2 is credible until the offline scenario passes repeatedly on real devices."));
A(p("Phase Zero itself is complete as of 2026-11-15 within this session: research corpus, competitor analysis, standards study, architecture baseline with seven accepted ADRs, the exact 380-task roadmap, this master plan document, the public website at https://humaneos.vercel.app, and the portfolio integration at https://muhammadwhiz.vercel.app. Overall project progress stands at 43 of 380 tracked tasks — approximately 11 percent — all of them Phase-Zero research, planning and launch deliverables."));

// ── Appendix A: 380 tasks (landscape) ────────────────────────────────────────
function taskRow(t) {
  const cell = (text, w) => new TableCell({
    width: { size: w, type: WidthType.PERCENTAGE },
    margins: { top: 60, bottom: 60, left: 80, right: 80 },
    children: [new Paragraph({ spacing: { line: 252 }, children: [new TextRun({ text: String(text), size: 15, font: { ascii: "Arial" }, color: "222222" })] })],
  });
  return new TableRow({ cantSplit: true, children: [
    cell(t.id, 7), cell(t.title + " — " + t.description, 34), cell("WS" + t.ws + " · " + t.workstream, 16),
    cell(t.priority, 5), cell(t.dependencies, 10), cell(t.acceptance, 20), cell(t.status, 8),
  ]});
}
const appendixHeader = new TableRow({ tableHeader: true, cantSplit: true, children: ["ID", "Task and description", "Category / module", "Priority", "Dependencies", "Acceptance criteria", "Status"].map((t, i) => new TableCell({
  width: { size: [7, 34, 16, 5, 10, 20, 8][i], type: WidthType.PERCENTAGE },
  shading: { type: ShadingType.CLEAR, fill: P.table.headerBg },
  margins: { top: 60, bottom: 60, left: 80, right: 80 },
  children: [new Paragraph({ spacing: { line: 252 }, children: [new TextRun({ text: t, size: 15, bold: true, color: P.table.headerText, font: { ascii: "Arial" } })] })],
}))});
const taskTable = new Table({
  width: { size: 100, type: WidthType.PERCENTAGE }, layout: TableLayoutType.FIXED,
  borders: { top: { style: BorderStyle.SINGLE, size: 6, color: P.table.accentLine }, bottom: { style: BorderStyle.SINGLE, size: 6, color: P.table.accentLine }, left: NB, right: NB, insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: P.table.innerLine }, insideVertical: { style: BorderStyle.SINGLE, size: 4, color: P.table.innerLine } },
  rows: [appendixHeader, ...TASKS.map(taskRow)],
});

// ── assemble document ────────────────────────────────────────────────────────
const footerArabic = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "888888", font: { ascii: "Arial" } })] })] });
const footerRoman = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "888888", font: { ascii: "Arial" } })] })] });

const doc = new Document({
  creator: "MuhammadWhiz",
  title: "Humanity OS — Master Research and Execution Plan",
  description: "Phase Zero deliverable: research, architecture, 380-task roadmap",
  styles: {
    default: { document: { run: { size: 21, font: BODY } } },
  },
  features: { updateFields: true },
  sections: [
    { // cover
      properties: { page: { margin: { top: 0, bottom: 0, left: 0, right: 0 } } },
      children: buildCoverR2({
        title: "HUMANITY OS",
        subtitle: "Master Research and Execution Plan — Phase Zero",
        englishLabel: "RESEARCH & DEVELOPMENT",
        metaLines: [
          "A unified, field-first humanitarian operating system",
          "Prepared by MuhammadWhiz — Founder / Creator",
          "Phase Zero · 2026-11-15",
          "humaneos.vercel.app",
        ],
        footerRight: "CONFIDENTIAL TO THE PROJECT · HONEST STATUS: RESEARCH & DEVELOPMENT",
      }),
    },
    { // front matter: summary + TOC (roman)
      properties: {
        type: SectionType.NEXT_PAGE,
        page: { margin: { top: 1100, bottom: 1100, left: 1200, right: 1200 }, pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN } },
      },
      footers: { default: footerRoman },
      children: [
        h1("Executive Summary of Contents"),
        p("This plan contains twenty-five sections and one appendix. Sections 1-6 carry the executive summary, vision and research evidence. Sections 7-14 define scope, architecture, security, interoperability, AI policy and disaster intelligence. Sections 15-25 cover roles, design, MVP, roadmap, infrastructure, costs, quality, deployment, risk, stack and timeline. Appendix A is the exact 380-task master roadmap with identifiers, categories, priorities, dependencies, acceptance criteria and honest statuses."),
        new Paragraph({ spacing: { before: 200 }, children: [] }),
        new Paragraph({ pageBreakBefore: true, spacing: { after: 200 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Table of Contents", size: 30, bold: true, color: P.primary, font: H })] }),
        new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-1" }),
        new Paragraph({
          spacing: { before: 200 },
          children: [new TextRun({ text: "Note: This Table of Contents is generated via field codes. To ensure page number accuracy after editing, please right-click the TOC and select \"Update Field.\"", italics: true, size: 18, color: "888888", font: { ascii: "Arial" } })],
        }),
      ],
    },
    { // body (arabic)
      properties: {
        type: SectionType.NEXT_PAGE,
        page: { margin: { top: 1100, bottom: 1100, left: 1200, right: 1200 }, pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } },
      },
      footers: { default: footerArabic },
      children: body,
    },
    { // appendix landscape
      properties: {
        type: SectionType.NEXT_PAGE,
        page: { size: { orientation: "landscape" }, margin: { top: 900, bottom: 900, left: 900, right: 900 }, pageNumbers: { formatType: NumberFormat.DECIMAL } },
      },
      footers: { default: footerArabic },
      children: [
        h1("Appendix A — The 380-Task Master Roadmap"),
        p([r("Exactly 380 individually numbered tasks across twelve workstreams (25, 25, 30, 35, 40, 40, 35, 35, 40, 25, 25, 25). Full per-task detail including test requirements and complexity lives in "), mono("docs/roadmap/HUMANITY-OS-380-TASK-MASTER-ROADMAP.md"), r(" and the machine-readable source "), mono("HUMANITY-OS-380-TASKS.json"), r(". Status policy: only deliverables that exist on disk or on a live URL are marked complete.")]),
        taskTable,
      ],
    },
  ],
});

const buf = await Packer.toBuffer(doc);
fs.writeFileSync("/home/z/my-project/docs/HUMANITY-OS-MASTER-RESEARCH-AND-EXECUTION-PLAN.docx", buf);
fs.copyFileSync("/home/z/my-project/docs/HUMANITY-OS-MASTER-RESEARCH-AND-EXECUTION-PLAN.docx", "/home/z/my-project/download/HUMANITY-OS-MASTER-RESEARCH-AND-EXECUTION-PLAN.docx");
console.log("DOCX written:", buf.length, "bytes; tasks embedded:", TASKS.length);
