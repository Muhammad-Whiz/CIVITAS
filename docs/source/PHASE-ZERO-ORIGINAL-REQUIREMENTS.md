# HUMANITY OS — MASTER RESEARCH, ARCHITECTURE, DEVELOPMENT & DEPLOYMENT DIRECTIVE

**Project:** Humanity OS  
**Official deployment domain:** https://humaneos.vercel.app/  
**Primary objective:** Build a world-class, secure, cloud-native, offline-first humanitarian operating system.  
**Development environment:** Existing project repository and available z.ai tools.  
**Deployment:** Vercel, using the existing authenticated account and configured deployment credentials.  
**Development philosophy:** Research first. Architect properly. Build systematically. Test everything. Deploy real functionality. Document honestly.

---

# PART 1 — YOUR MISSION

You are not being asked to create an ordinary website, dashboard, SaaS template, landing page, or prototype.

You are being assigned to architect and develop **Humanity OS**, a comprehensive humanitarian operating system designed to improve how the world's humanitarian organizations, NGOs, international institutions, governments, donors, local responders and field teams operate.

Humanity OS aims to unify:

- Humanitarian operations.
- Disaster response.
- Field data collection.
- Beneficiary registration.
- Protection and case management.
- Grant and donor management.
- Financial accounting.
- Procurement.
- Supply chain and logistics.
- Human resources.
- Community accountability.
- Crisis intelligence.
- GIS and geospatial intelligence.
- Monitoring, Evaluation, Accountability and Learning (MEAL).
- Institutional coordination.
- Security and data sovereignty.
- Predictive intelligence.
- Impact measurement.
- Inter-agency interoperability.

Our ambition is to create infrastructure that can eventually serve organizations operating across countries, disaster zones, refugee camps, remote communities and complex humanitarian environments.

We want a product with the engineering ambition of a serious global institutional platform.

Think about the reliability, discipline and engineering standards expected from infrastructure used by international humanitarian organizations.

However, do not pretend that Humanity OS is already an approved UN system, certified security product, operational disaster-response network or established international institution.

Build the real foundations required to earn that trust.

**Your responsibility is to turn this vision into an actual software product.**

# PART 2 — FIRST ACTION: DEEP RESEARCH BEFORE DEVELOPMENT

Do not immediately start writing components or creating dashboard screens.

First conduct substantial technical, product, security, interoperability and humanitarian-sector research.

Research the existing ecosystem, including:

- SAP.
- Oracle NetSuite.
- Salesforce.
- Microsoft Dynamics.
- KoboToolbox.
- ActivityInfo.
- DHIS2.
- Open Data Kit (ODK).
- CommCare.
- Sahana Eden.
- OpenMRS.
- Primero.
- UN OCHA Humanitarian Data Exchange (HDX).
- IATI.
- HXL.
- UNHCR PRIMES.
- Sphere standards.
- IASC guidance.
- CHS (Core Humanitarian Standard).
- Relevant ISO standards.
- Humanitarian Data Exchange standards.
- Humanitarian data responsibility guidance.
- GDPR and applicable national privacy and data-protection legislation.

Investigate:

1. What these systems actually provide.
2. Their technical architectures.
3. Their limitations.
4. Their integration capabilities.
5. Their licensing models.
6. Their offline capabilities.
7. Their security models.
8. Their data formats.
9. Their interoperability standards.
10. Their shortcomings for grassroots organizations.
11. Their suitability for conflict and disaster environments.
12. Their deployment and hosting requirements.

Use primary documentation, official technical specifications, published research, standards bodies and credible humanitarian-sector publications.

Do not invent competitor weaknesses. Distinguish documented limitations from our hypotheses.

## Required research deliverables

Create a `/research/` directory containing:

- `COMPETITOR-ANALYSIS.md`
- `HUMANITARIAN-STANDARDS.md`
- `TECHNOLOGY-RESEARCH.md`
- `OFFLINE-FIRST-RESEARCH.md`
- `SECURITY-THREAT-MODEL.md`
- `DATA-SOVEREIGNTY-RESEARCH.md`
- `INTEROPERABILITY-RESEARCH.md`
- `DISASTER-INTELLIGENCE-RESEARCH.md`
- `PRODUCT-DIFFERENTIATION.md`
- `ARCHITECTURE-DECISIONS.md`
- `TECHNICAL-RISK-REGISTER.md`
- `RESEARCH-SOURCES.md`

Every significant architectural decision must have a reason and supporting technical evidence.

Do not assume that every proposed technology is compatible with every other technology.

For example, investigate whether Turso, SQLite, CRDTs, browser storage, cloud synchronization and peer-to-peer networking can work together reliably under our intended deployment model.

Document the actual limitations and recommended alternatives.

# PART 3 — THE 200 HUMANITARIAN PROBLEMS

Our product requirements are extensive. They are not optional inspirational ideas.

Build a traceability system covering every requirement in the original 100-problem operational specification and the 100-problem innovation-gap specification.

Do not merge unrelated requirements simply to make the project look smaller.

Every requirement must receive:

- Unique requirement ID.
- Problem description.
- Intended users.
- Proposed solution.
- Module ownership.
- Technical dependencies.
- Data requirements.
- Security classification.
- Implementation priority.
- Acceptance criteria.
- Test cases.
- Current implementation status.

## A. The original 100 operational requirements

Preserve and implement the complete requirements across these ten domains:

**1. Field Data Collection & Needs Assessment (1–12)**

Offline surveys, dynamic skip logic, GPS geotagging, multilingual forms, validation, multimedia evidence, repeating household groups, rapid disaster triage, automated aggregation, enumerator performance, baseline/endline comparisons and cascading geographic selection.

**2. Beneficiary Registration & Identity Management (13–22)**

Duplicate detection, biometric integration readiness, household dependency mapping, QR/NFC ration credentials, vulnerability scoring, camp allocation, cross-agency referrals, beneficiary lifecycle, proxy authorization and granular consent.

**3. Protection, Child Welfare & Case Management (23–32)**

Strict RBAC, separated-child tracing, caseload balancing, pseudonymization, care plans, supervisory approvals, secure case handovers, sensitive-record audit trails, MHPSS tracking and legal documentation.

**4. Grant Management, Donor Compliance & Fundraising (33–42)**

Donor fund segregation, grant deadlines, compliance enforcement, budget versioning, co-financing, sub-grantee due diligence, donor CRM, overhead recovery, pledge reconciliation and audit-ready archives.

**5. Humanitarian Finance & Multi-Currency Accounting (43–52)**

Multi-currency accounting, exchange gains/losses, cost centers, burn-rate monitoring, petty cash, approval hierarchies, donor-specific reports, accrual/cash reporting, tax exemption and fraud detection.

**6. Supply Chain, Procurement & Warehouse Logistics (53–62)**

Competitive bidding, vendor screening, FEFO, multi-warehouse visibility, cargo tracking, customs clearance, kit assembly, reorder alerts, fleet management and asset registries.

**7. Monitoring, Evaluation, Accountability & Learning (63–72)**

Logframe indicators, demographic disaggregation, double-counting prevention, PDM, feedback mechanisms, whistleblower channels, live dashboards, data-quality audits, 3W/4W mapping and lessons learned.

**8. Cash & Voucher Assistance (73–80)**

Bulk mobile-money integrations, e-vouchers, commodity restrictions, payment reconciliation, FSP fees, MEB indexing, liquidity monitoring and AML/KYC workflows.

**9. Human Resources, Surge Staffing & Duty of Care (81–90)**

Emergency rosters, split payroll, security clearance, training certification, employment compliance, grant timesheets, volunteer management, medical evacuation readiness, staff handovers and misconduct screening.

**10. Inter-Agency Coordination, GIS & Crisis Response (91–100)**

Hazard mapping, cluster coordination, pooled funds, anticipatory action, HACT/PSEA assessments, infrastructure registries, community broadcasts, translation, privacy-preserving deduplication and donor transparency.

## B. The 100 innovation gaps

Build a second traceability matrix for all 100 innovation problems.

The following ten domains must retain every individual problem and its proposed solution.

**1. Upward-Reporting Trap & Field Friction (1–12)**

- Boardroom-first design bias.
- WhatsApp shadow-OS.
- Spreadsheet glue epidemic.
- Shared-device amnesia.
- Low-literacy user exclusion.
- Zero voice-first field capture.
- Offline synchronization conflicts.
- Battery and thermal limitations.
- Rigid schema lock-in.
- Paper-to-digital hybrid failure.
- Offline peer-to-peer mesh synchronization.
- One-way data extraction.

**2. Inter-Agency & Ecosystem Silos (13–24)**

- Walled-garden agency mentality.
- Beneficiary survey fatigue.
- Broken referrals.
- Outdated 3W/4W maps.
- Duplicate procurement bidding.
- Beneficiary data portability.
- Local NGO exclusion.
- Donor portal fragmentation.
- Sub-grantee visibility gaps.
- Unstandardized humanitarian taxonomy.
- Siloed needs assessments.
- Institutional knowledge loss.

**3. Proposal-to-Execution Disconnect (25–34)**

- Static proposals.
- Historical cost intelligence.
- Logframe/workplan/budget synchronization.
- Rapid emergency proposal generation.
- Donor rule enforcement.
- No-cost extension chaos.
- Narrative and metric attribution.
- Overhead recovery.
- Funding pipeline blindness.
- Donor rejection feedback.

**4. Financial, Procurement & Fraud Blind Spots (35–46)**

- Ghost beneficiary collusion.
- Bid-rigging detection.
- Last-mile diversion.
- Informal economy payments.
- Auditable informal transfer workflows.
- Hyperinflation accounting.
- Procurement lead-time prediction.
- Expiry redistribution.
- Split-purchase evasion.
- Cash advance reconciliation.
- Donor clawback prevention.
- Sanctions and dual-use screening.

**5. Security, Privacy & Dual-Use Governance (47–58)**

- Coerced consent.
- Hostile-regime data seizure.
- Cryptographic emergency key revocation.
- Metadata surveillance exposure.
- AI data leakage.
- Instant staff offboarding.
- Third-party breach monitoring.
- Data residency violations.
- Business email compromise.
- Unprotected data exports.
- Data minimization.
- Unverified AI-generated reports.

**6. Human Capital & Duty of Care (59–68)**

- Contract cliff talent loss.
- Burnout and trauma exposure.
- Local/expat compensation inequality.
- Conflict-aware movement management.
- Kidnapping and crisis readiness.
- Volunteer credential verification.
- Hyper-local dialect matching.
- Multi-grant staffing fraud.
- Delayed per diem payments.
- Institutional memory evaporation.

**7. Community Accountability & Localization (69–78)**

- Tokenistic accountability.
- Algorithmic exclusion bias.
- Community co-design.
- Dialect-native hotlines.
- Retaliation risk.
- Aid dependency measurement.
- Market distortion.
- Informal mutual-aid exclusion.
- Misinformation detection.
- Post-exit abandonment.

**8. Supply Chain, Climate & Predictive Intelligence (79–90)**

- Reactive logistics.
- Last-mile road reality.
- Carbon and green procurement.
- Spare-parts management.
- Cold-chain micro-excursions.
- Cash-out liquidity.
- Cross-border customs bottlenecks.
- Reverse logistics.
- Multi-echelon stockpile visibility.
- Supplier capacity overcommitment.
- Satellite-to-ground verification.
- Inflation-triggered cash adjustments.

**9. Monitoring, Evaluation & Impact Proof (91–100)**

- Activity versus outcome measurement.
- Vanity metrics.
- Attribution versus contribution.
- Longitudinal tracking.
- Qualitative data paralysis.
- Audit-driven theater.
- Adaptive management delays.
- Cost-per-outcome transparency.
- Evaluation recommendation execution.
- Sovereign infrastructure dependency.

# PART 4 — THE 100 ADVANCED HUMANITY OS CAPABILITIES

These are the 100 advanced capabilities in our proposed product architecture.

Preserve their intended functionality and map each one to a real technical implementation.

## Module 1 — Field-First & Edge-Native Execution (1–12)

1. Field-utility-first design.
2. Encrypted operational chat with structured operational events.
3. Zero-CSV unified data fabric.
4. Shared-device PIN/NFC profile switching.
5. Iconic and audio-guided low-literacy interfaces.
6. Multilingual voice-to-structured-data pipeline.
7. CRDT-powered conflict-free synchronization.
8. Ultra-lightweight local runtime.
9. Two-minute schema hot-swapping.
10. OCR for stamped paper ledgers.
11. Peer-to-peer offline mesh synchronization.
12. Bi-directional field intelligence.

## Module 2 — Inter-Agency Protocol & Ecosystem Network (13–24)

13. Humanitarian Data Model interoperability.
14. Privacy-preserving beneficiary deduplication.
15. Closed-loop inter-agency referrals.
16. Real-time 3W/4W operational maps.
17. Cooperative procurement pooling.
18. Portable beneficiary credentials.
19. Free Community Core for grassroots NGOs.
20. Multi-donor reporting syndication.
21. Sub-grantee telemetry.
22. Universal humanitarian item taxonomy.
23. Unified multi-sector household intake.
24. Institutional knowledge graph.

## Module 3 — Autonomous Proposal-to-Execution Engine (25–34)

25. Executable grant proposals.
26. Historical unit-cost intelligence.
27. Live logframe/workplan/budget synchronization.
28. Rapid emergency proposal generation.
29. Contextual donor compliance guardrails.
30. No-cost extension modeling.
31. Narrative-to-metric attribution.
32. Shared-cost allocation engine.
33. Probabilistic funding and cash-flow forecasting.
34. Donor feedback indexing.

## Module 4 — Fraud-Proof Finance & Radical Economy Accounting (35–46)

35. Graph-based ghost beneficiary detection.
36. Forensic bid-rigging scanner.
37. Last-mile custody verification.
38. No-receipt compliance workflows.
39. Auditable informal transfer ledgers.
40. Hyperinflation multi-ledger accounting.
41. Predictive customs and lead-time intelligence.
42. Expiry redistribution marketplace.
43. Split-purchase detection and prevention.
44. Field cash-advance reconciliation.
45. Continuous pre-audit readiness.
46. Fuzzy sanctions screening.

## Module 5 — Zero-Trust Security, Sovereignty & Conflict-Zone Resilience (47–58)

47. Granular and revocable consent.
48. Sovereign encrypted beneficiary vaults.
49. Duress PIN and emergency cryptographic key destruction.
50. Metadata minimization and protection.
51. Private/air-gapped AI inference.
52. Instant organizational offboarding.
53. Third-party security monitoring.
54. Automated data-residency architecture.
55. Cryptographic vendor bank-detail verification.
56. Watermarked and policy-controlled exports.
57. Automated data minimization and retention.
58. Evidence-grounded AI with source citations.

## Module 6 — Human Capital & Institutional Memory (59–68)

59. Cross-grant talent bridge.
60. Burnout and trauma-exposure safeguards.
61. Multi-currency compensation.
62. Conflict-aware movement management.
63. Emergency crisis command console.
64. Volunteer credentialing.
65. Hyper-local dialect and cultural matching.
66. Multi-grant effort limits.
67. Automated per diem and hazard pay.
68. Institutional handover intelligence.

## Module 7 — Community Accountability & Localization (69–78)

69. Closed-loop community feedback.
70. Algorithmic fairness auditing.
71. Participatory community aid voting.
72. Dialect-native voice hotlines.
73. Privacy-protected whistleblower channels.
74. Household resilience tracking.
75. Market-aware cash-versus-in-kind recommendations.
76. Rapid mutual-aid micro-grant workflows.
77. Misinformation early warning.
78. Community asset handover application.

## Module 8 — Predictive Supply Chain & Climate Intelligence (79–90)

79. Anticipatory action triggers.
80. Crowd-sourced road and bridge telemetry.
81. Carbon-aware procurement scoring.
82. Asset maintenance digital twins.
83. IoT/BLE cold-chain alerts.
84. Mobile-money liquidity intelligence.
85. Cross-border customs intelligence.
86. Reverse logistics and medical waste.
87. Regional surge-stock visibility.
88. Supplier capacity monitoring.
89. Satellite damage-to-dispatch workflows.
90. Inflation-indexed cash assistance.

## Module 9 — Outcome Proof & Sovereign Infrastructure (91–100)

91. Longitudinal outcome verification.
92. Depth-of-impact scoring.
93. Multi-agency attribution modeling.
94. Long-term portable crisis records.
95. Qualitative theme synthesis.
96. Automated compliance evidence.
97. Adaptive management loops.
98. Cost-per-outcome transparency.
99. Executable evaluation recommendations.
100. Open-core sovereign humanitarian infrastructure.

**IMPORTANT:** The three specifications above must remain individually traceable. They are not interchangeable lists. Do not silently discard, simplify or claim to have implemented advanced features merely because a dashboard displaying their names exists.

# PART 5 — OUR ARCHITECTURAL PHILOSOPHY

We are pursuing four major architectural pillars.

## Pillar A: Edge-first, zero-trust, event-sourced infrastructure

Research and design:

- SQLite local databases.
- Turso/libSQL or another justified distributed SQLite-compatible backend.
- CRDT-based conflict resolution.
- IndexedDB for browser-local data.
- DuckDB/WASM where analytical workloads justify it.
- Immutable, append-only operational event records.
- Cryptographically verifiable audit events.
- Cloud synchronization.
- Offline-first PWA architecture.
- Resumable synchronization.
- Background synchronization.
- Multi-device operation.
- Conflict resolution interfaces.
- Event replay and recovery.

The system must support fieldwork without internet access.

A field worker must be able to create, edit, validate and preserve operational records while disconnected.

Upon reconnection, synchronization must safely reconcile changes.

Do not implement fake offline support that only caches the homepage.

Test actual offline data creation, application restart, device restart and subsequent synchronization.

Do not claim CRDT guarantees unless the selected data model and implementation genuinely provide them.

## Pillar B: Immutable event-sourced operational ledger

Important actions must generate structured events.

Examples:

- Beneficiary registered.
- Household updated.
- Assessment completed.
- Distribution authorized.
- Stock received.
- Inventory dispatched.
- Purchase approved.
- Grant expenditure recorded.
- Case access granted.
- Sensitive document exported.
- Community complaint resolved.

Every event must have appropriate:

- Organization context.
- User identity.
- Timestamp.
- Entity reference.
- Event type.
- Authorization context.
- Integrity verification.
- Previous-event linkage where appropriate.
- Synchronization status.

Financial records, dashboards and donor reports should derive from validated source data, not manually duplicated numbers.

Design for corrections through auditable compensating events rather than silently modifying financial history.

## Pillar C: Sovereign and hybrid infrastructure

Humanity OS should eventually support:

1. Managed cloud hosting.
2. Single-tenant organizational deployment.
3. Regional data residency.
4. Local server deployment.
5. Air-gapped deployment.
6. Self-hosting.
7. Local encrypted data stores.
8. Organization-controlled encryption keys.

Research how to support these without making Vercel the permanent home of sensitive humanitarian records.

Vercel is our first application deployment platform, not a reason to ignore data sovereignty.

## Pillar D: Open humanitarian interoperability

Design native integration pathways for:

- HDX.
- HXL.
- IATI.
- KoboToolbox.
- ODK.
- DHIS2.
- GIS platforms.
- QGIS.
- ArcGIS.
- Common financial formats.
- Donor reporting templates.
- External identity providers.
- Payment and mobile-money providers.

Use documented APIs, schemas and export/import formats.

Do not claim official certification or formal partnerships without evidence.

# PART 6 — TECHNICAL STACK AND ENGINEERING RESEARCH

Select the stack based on evidence, not personal preference.

Evaluate:

**Frontend**
- Next.js.
- React.
- TypeScript.
- Tailwind CSS.
- Accessible component systems.
- PWA.
- Service workers.
- IndexedDB.
- Responsive mobile-first layouts.

**Backend**
- Next.js server functionality or a dedicated backend where justified.
- Type-safe APIs.
- Background jobs.
- Event processing.
- Authentication and authorization.
- Validation and schema management.

**Database**
- PostgreSQL for relational organizational data where appropriate.
- Turso/libSQL and SQLite for local-first synchronization where appropriate.
- IndexedDB for browser persistence.
- Object storage for documents and multimedia.
- Separate analytical storage when required.

**Security**
- Modern encryption.
- Argon2id or an appropriately maintained password hashing implementation.
- WebAuthn/passkeys.
- MFA.
- Secure session management.
- RBAC and ABAC.
- Organization and project-level authorization.
- Audit logs.
- Rate limiting.
- Secrets management.
- Data retention policies.

**Deployment**
- Vercel.
- GitHub.
- Automated CI/CD.
- Preview deployments.
- Production deployments.
- Environment-specific configuration.
- Database migrations.
- Backup and recovery.

**Important technical rule:**

Do not put database credentials, service-role keys, private API tokens, encryption master keys or administrative secrets in browser code or GitHub.

Use environment variables and secure server-side execution.

Never commit real secrets.

# PART 7 — HUMANITY OS PRODUCT SUITE

Build the product as modular infrastructure with shared identity, shared data models and consistent authorization.

The modules must eventually work together, not become disconnected demo applications.

### 1. Humane Field

Field collection, offline surveys, assessments, GPS, multimedia, multilingual forms, voice capture, offline queues, shared-device workflows and synchronization.

### 2. Humane ID

Beneficiary profiles, household relationships, portable credentials, deduplication, QR codes, consent and identity verification integrations.

Biometrics must be optional, legally justified, consent-governed and never treated as a default requirement for receiving assistance.

### 3. Humane Protect

Confidential protection cases, safeguarding, child protection, referrals, caseworkers, restricted notes and supervised workflows.

### 4. Humane Grants

Grant lifecycles, donor management, proposals, logframes, budgets, reporting, compliance and approvals.

### 5. Humane Ledger

Multi-currency accounting, grant cost centers, expenses, financial approvals, reconciliation, cash management and audit trails.

### 6. Humane Supply

Procurement, tendering, warehouses, inventory, FEFO, fleet management, assets, vendors, shipment tracking and last-mile custody.

### 7. Humane Pulse

MEAL, indicators, outcome measurement, data-quality monitoring, geographic analysis, operational dashboards and crisis intelligence.

### 8. Humane People

Human resources, volunteer management, payroll workflows, deployment readiness, training, staff wellbeing and institutional handovers.

### 9. Humane Connect

Inter-agency communication, structured operational messaging, referrals, coordination, community feedback and external integrations.

### 10. Humane Intelligence

Evidence-grounded AI assistance, reporting, OCR, translation, operational analysis, forecasting and knowledge retrieval.

### 11. Humane Command

Unified organizational overview, incident management, crisis response, approvals, operational status and emergency coordination.

### 12. Humane Protocol

Open schemas, developer APIs, integration adapters, event specifications, interoperability and self-hosting.

All modules must use consistent organization, workspace, permission, event and data ownership models.

# PART 8 — THE ADDITIONAL INNOVATIONS

Do not overlook the specific innovations that distinguish Humanity OS.

Research and plan implementations for:

- Multilingual voice-to-structured-data.
- Field-first user experiences.
- Zero-CSV operational workflows.
- Shared-device identity switching.
- Conflict-free synchronization.
- Offline peer-to-peer networking.
- Dynamic schema distribution.
- Paper ledger OCR.
- Privacy-preserving cross-agency deduplication.
- Portable beneficiary credentials.
- Executable grant proposals.
- Historical procurement intelligence.
- Fraud and bid-rigging analysis.
- Hyperinflation-aware accounting.
- Cryptographic data protection.
- Emergency key revocation.
- Metadata minimization.
- Sovereign AI.
- Automated staff offboarding.
- Community co-design.
- Protected whistleblower reporting.
- Mutual-aid micro-grants.
- Climate-aware procurement.
- Satellite damage analysis.
- Predictive logistics.
- Longitudinal outcome verification.
- Automated audit evidence.
- Open humanitarian infrastructure.

Treat these as research and engineering programs. Establish what is feasible, what requires external hardware, what requires third-party providers, and what cannot safely be implemented in a browser-only environment.

# PART 9 — LIVE DISASTER INTELLIGENCE AND GLOBAL CRISIS WATCH

This is a major product requirement.

Humanity OS must have a serious crisis-intelligence experience, not decorative animated maps.

Build a dedicated Disaster Intelligence and Global Watch section.

It should cover:

## A. Live earthquake monitoring

Investigate and integrate appropriate real sources such as:

- USGS Earthquake Hazards Program APIs.
- EMSC where an appropriate data interface exists.
- Official national geological and seismic monitoring sources.

Show, when available:

- Earthquake magnitude.
- Event time.
- Coordinates.
- Depth.
- Location.
- Source.
- Event status.
- Data freshness.
- Map position.
- Source attribution.

Allow filtering by magnitude, time and geographic region.

## B. Global disaster monitoring

Investigate:

- GDACS.
- ReliefWeb.
- Copernicus Emergency Management Service.
- NASA FIRMS.
- NASA Earthdata.
- NOAA.
- Relevant national disaster-management agencies.
- UN OCHA sources.

Monitor relevant categories:

- Earthquakes.
- Floods.
- Cyclones.
- Storms.
- Wildfires.
- Drought.
- Extreme weather.
- Volcanic activity.
- Humanitarian emergencies.
- Infrastructure disruptions.

## C. Satellite and Earth observation

Create an architecture for integrating legitimate satellite and geospatial data sources.

Investigate:

- NASA GIBS.
- NASA FIRMS.
- Copernicus Sentinel services.
- Sentinel Hub where licensing and API access permit.
- Landsat.
- OpenStreetMap.
- Appropriate geospatial datasets.

Support map layers, timestamps, source metadata and historical comparisons.

Do not label an ordinary map tile as live satellite imagery.

Do not invent real-time satellite surveillance.

Clearly distinguish between live feeds, recent imagery, historical imagery and simulated data.

## D. GPS and geospatial operations

Implement:

- Map-based incident locations.
- Geotagged assessments.
- Infrastructure status.
- Operational area boundaries.
- Disaster impact zones.
- Field-team location sharing with explicit authorization.
- Time-limited location permissions.
- Privacy-preserving location controls.
- Geospatial filtering.

GPS must never silently track users.

Sensitive beneficiary and staff locations must not appear on public maps.

## E. Space and Earth observation intelligence

Create an extensible research and integration section for:

- Earth observation.
- Satellite-based environmental monitoring.
- Space-weather alerts.
- Relevant solar activity.
- Satellite and communications disruption alerts where reliable sources exist.

Do not turn the product into an unrelated astronomy news website. Focus on data that can improve humanitarian preparedness and response.

## F. Threat and incident management

Build an operational incident-management framework for:

- Natural disasters.
- Infrastructure failure.
- Severe weather.
- Communications outages.
- Cybersecurity incidents.
- Operational disruption.
- Humanitarian access constraints.
- Supply chain interruption.

Use clear incident classifications, source attribution, timestamps, verification status and escalation workflows.

Avoid publishing sensitive operational information that could endanger affected communities or field staff.

## G. Cybersecurity intelligence

Build a defensive cybersecurity area.

Include:

- Security advisories.
- Vulnerability monitoring.
- Dependency security.
- Application security status.
- Incident response workflows.
- Security awareness.
- Organization security checklists.
- Phishing awareness.
- Breach response procedures.
- Secure configuration guidance.
- Threat intelligence from legitimate public sources.

This must be defensive and humanitarian-focused.

Do not build offensive surveillance, unauthorized tracking or attack capabilities.

## H. Disaster intelligence user experience

Create a premium interactive global map with:

- Searchable events.
- Geographic filters.
- Time filters.
- Severity filters.
- Event detail panels.
- Source references.
- Last-updated timestamps.
- Map layers.
- Historical event views.
- Operational notes.
- Alert subscription architecture.

Every data feed must have a source registry.

Every feed must report whether it is working, unavailable, delayed or using cached information.

If an API requires credentials, document the requirement and create the integration interface without pretending the API is connected.

**Never fabricate live earthquake counts, disaster alerts, GPS activity, satellite imagery, threat reports or humanitarian statistics.**

For unavailable services, show an explicit demo mode with simulated data visibly marked as simulated.

# PART 10 — LANDING WEBSITE AND PUBLIC INSTITUTIONAL EXPERIENCE

The public website is an extremely important part of this project.

Deployment domain:

https://humaneos.vercel.app/

Design inspiration:

https://webflow.com/

Study Webflow's presentation quality, visual cleanliness, spacing, typography, navigation, interaction design and professional product storytelling.

Do not copy its branding or reproduce its interface.

We want Humanity OS to feel like an established international technology institution.

Think:

- International institutional credibility.
- Apple-level visual polish.
- Modern enterprise software.
- Premium editorial design.
- Global humanitarian infrastructure.
- Research-driven product presentation.
- Exceptional clarity.
- Beautiful information architecture.
- Sophisticated maps and data visualization.

The visual experience must be clean, restrained, exceptionally polished and highly readable.

Avoid:

- Generic AI-generated landing pages.
- Excessive gradients.
- Random glowing cards.
- Overused glassmorphism.
- Huge empty spaces.
- Cartoon illustrations.
- Cheap dashboard templates.
- Unnecessary animations.
- Low-contrast typography.
- Fake testimonials.
- Fake organizational partners.
- Fake certifications.
- Fake impact statistics.

Create a distinctive Humanity OS design system.

Research and choose:

- Primary and secondary colors.
- Institutional accent color.
- Typography.
- Font hierarchy.
- Spacing system.
- Border system.
- Iconography.
- Map styling.
- Chart styling.
- Motion principles.
- Light and dark themes.

Create a consistent brand signature.

The website should look equally excellent on desktop, tablet and mobile.

## Required public pages

Implement all the following routes.

### Public and institutional pages

**1. `/` — Main Flagship Overview**

Explain Humanity OS, its mission, the problem it solves, the integrated platform, its architecture, global humanitarian applications and future vision.

Include an interactive global crisis intelligence preview using genuine source-backed information.

**2. `/platform` — Full Architecture Tour**

Explain how Field, Finance, Supply, Grants, Protection, People, Intelligence and MEAL work together.

Show how information moves through the system.

**3. `/manifesto` — The Humane Manifesto**

Explain why humanitarian technology must prioritize affected communities, field workers, transparency, dignity, privacy and local ownership.

Include our open-protocol commitment.

**4. `/security` — Zero-Trust and Sovereign Security**

Explain our actual security architecture, encryption boundaries, access controls, auditability, data residency, offline security and hosting model.

Clearly separate implemented protections from planned capabilities.

**5. `/pricing` — Access and Pricing**

Present the intended model:

- Free Community Core for eligible grassroots organizations.
- Institutional plans for international NGOs.
- Enterprise deployments.
- Sovereign and self-hosted deployments.

Do not advertise nonexistent features as currently available.

### Core product pages

**6. `/field` — Humane Field**

**7. `/ledger` — Humane Ledger**

**8. `/supply` — Humane Supply**

**9. `/id` — Humane ID**

**10. `/grants` — Humane Grants**

**11. `/pulse` — Humane Pulse**

Each page must explain its problem, workflow, architecture, users, integrations and implementation status.

### Organization-specific pages

**12. `/for/un-agencies`**

UN agencies, clusters and multilateral organizations.

**13. `/for/international-ngos`**

International NGOs and large implementing organizations.

**14. `/for/grassroots`**

Local NGOs and grassroots responders, emphasizing accessible and free core infrastructure.

**15. `/for/donors`**

Institutional donors, foundations and funding organizations.

These pages must be informative, credible and designed for institutional conversion.

Do not fabricate customer relationships.

### Application and developer ecosystem

**16. `/app` — Live OS Workspace**

The entry point to the actual application.

**17. `/demo` — Interactive Crisis Sandbox**

A preloaded disaster-response simulation that works without requiring registration.

**18. `/protocol` — Open Humanitarian Protocol**

Open schemas, standards, interoperability and self-hosting architecture.

**19. `/developers` — Developer Documentation**

API references, event schemas, synchronization documentation, SDK roadmap, integration guides and form-builder documentation.

## Navigation

Keep the primary navigation clean.

Primary links:

1. Platform.
2. Solutions.
3. Field App.
4. Security.
5. Protocol.

Primary actions:

- Interactive Demo.
- Launch OS.

On smaller screens, create an exceptionally good responsive navigation experience.

## Landing page content

The homepage should communicate the following:

Humanity OS is an integrated humanitarian operating system designed to connect the people, data, resources and decisions behind humanitarian response.

It should demonstrate:

- Field operations.
- Beneficiary services.
- Financial accountability.
- Supply chain coordination.
- Disaster intelligence.
- Institutional interoperability.
- Community accountability.
- Human impact.

Make the site feel like a serious platform being built for global use.

# PART 11 — THE ACTUAL APPLICATION

The application must not be a collection of nonfunctional dashboard screens.

Create a real application architecture.

## Organizational structure

Support:

- Organizations.
- Workspaces.
- Country offices.
- Regional offices.
- Projects.
- Programs.
- Departments.
- Teams.
- Users.
- Roles.
- Permissions.
- Organizational settings.

A user must only access data authorized for their organization and assigned scope.

## Authentication

Build:

- Registration.
- Login.
- Logout.
- Password recovery.
- Session management.
- MFA-ready architecture.
- Organization onboarding.
- Invitations.
- Role assignment.
- User profile.
- Security settings.

Use a secure authentication implementation. Do not invent fake login functionality.

## Initial application modules

Prioritize real, usable workflows.

At minimum, implement:

1. Organization creation.
2. User and role management.
3. Project creation.
4. Beneficiary registration.
5. Household registration.
6. Assessment forms.
7. Offline data persistence.
8. Field submissions.
9. Inventory management.
10. Warehouse management.
11. Procurement requests.
12. Grant records.
13. Budget records.
14. Expense records.
15. Approval workflows.
16. Operational incidents.
17. Map-based incident records.
18. Reports.
19. Audit logs.
20. Organizational dashboards.

These should share actual data models and permissions.

Create seeded demonstration data for the demo environment, but keep demo data isolated from production organizations.

# PART 12 — DATA ARCHITECTURE AND CLOUD STORAGE

This is a critical requirement.

We want a cloud-based platform, but humanitarian fieldwork cannot depend entirely on internet availability.

The correct model is **cloud-connected, local-first and sovereign-capable**.

Research and implement the following architecture.

## Cloud data

Investigate Turso/libSQL and suitable alternatives.

Use a managed cloud database for appropriately scoped operational data.

Use object storage for:

- Photos.
- Audio.
- Documents.
- Attachments.
- Evidence.
- Reports.

Use secure, signed upload and download mechanisms.

## Local data

Support browser-local persistence through:

- IndexedDB.
- SQLite/WASM where appropriate.
- Encrypted local data where supported by the security model.

The application should preserve legitimate offline changes and provide synchronization status.

## Cloud drive integrations

Design optional integrations for organizational storage providers such as:

- Google Drive.
- Microsoft OneDrive.
- SharePoint.
- S3-compatible storage.

These integrations must use official APIs and explicit organization authorization.

Users should be able to configure their storage policies.

Do not pretend that arbitrary personal cloud-drive accounts are already connected.

## Data ownership

Organizations must understand:

- Where their data lives.
- Who can access it.
- How it is encrypted.
- How it is exported.
- How it is deleted.
- How backups work.
- How long records are retained.
- What happens when they leave Humanity OS.

Design a portability and export strategy from the beginning.

# PART 13 — SECURITY AND HUMANITARIAN DATA RESPONSIBILITY

This is not an ordinary SaaS security requirement.

A breach could expose displaced people, children, survivors, local staff, medical information, political vulnerabilities and field operations.

Security is a product requirement, not a marketing section.

Build a threat model that covers:

- External attackers.
- Malicious insiders.
- Compromised field devices.
- Stolen tablets.
- Shared devices.
- Unauthorized exports.
- Session theft.
- API abuse.
- Supply-chain vulnerabilities.
- Cloud misconfiguration.
- Third-party integrations.
- Government or hostile-actor data seizure.
- Accidental disclosure.
- AI data leakage.
- Cross-organization data exposure.

Implement appropriate controls:

1. Strict tenant isolation.
2. RBAC and ABAC.
3. Server-side authorization.
4. Encryption in transit.
5. Encryption at rest.
6. Secure key management.
7. MFA.
8. Session revocation.
9. Audit logging.
10. Data minimization.
11. Consent management.
12. Export restrictions.
13. Rate limiting.
14. Secure headers.
15. Input validation.
16. CSRF protection where applicable.
17. XSS prevention.
18. SQL injection prevention.
19. Dependency scanning.
20. Backup and recovery.
21. Security incident logging.
22. Retention and deletion policies.
23. Secure file handling.
24. Organization offboarding.

Special attention:

**Sensitive protection and child welfare records must have stronger isolation than ordinary operational records.**

Do not let a warehouse administrator access GBV case notes.

Do not let an ordinary analyst export identifiable beneficiary records without explicit authorization.

Do not make exact beneficiary locations public.

Do not send sensitive personal data to public AI services.

Duress PINs and cryptographic shredding must be carefully researched. Do not implement a fake panic-wipe button or claim guaranteed deletion when offline devices cannot receive a remote command.

Document the limits of remote revocation, device compromise and local key destruction.

# PART 14 — AI AND HUMANITY INTELLIGENCE

Humanity OS should have an extensible AI architecture.

Potential capabilities:

- Multilingual translation.
- Voice transcription.
- Voice-to-structured-data.
- OCR.
- Report drafting.
- Qualitative feedback analysis.
- Data-quality anomaly detection.
- Historical cost analysis.
- Forecasting.
- Grant proposal assistance.
- Donor reporting assistance.
- Operational knowledge search.

However:

AI must never autonomously determine whether someone deserves food, shelter, medical treatment or protection.

High-impact decisions require appropriate human oversight.

Every generated report must distinguish source data from AI interpretation.

Numerical claims must be traceable to database records.

Use source-linked evidence and uncertainty indicators.

Build provider abstraction so organizations can eventually choose:

- Cloud AI.
- Private inference.
- Local models.
- Air-gapped inference.

Do not hardcode one paid AI provider into the entire architecture.

# PART 15 — WINDOWS, LINUX AND GITHUB ECOSYSTEM: SECOND PHASE

The first phase is the cloud-connected web platform.

The second phase must extend the architecture to Windows and Linux.

Plan the architecture now without diverting the first phase into an unfinished desktop application.

Eventually create:

- Windows desktop client.
- Linux desktop client.
- Local SQLite data engine.
- Offline synchronization service.
- Local document storage.
- Encrypted local database.
- Device enrollment.
- Cloud synchronization.
- Backup and restore.
- Import/export.
- Local server mode.
- Self-hosting deployment.

Investigate suitable technologies such as Tauri, Electron or another justified approach.

The desktop clients must use the same core schemas, authorization rules and synchronization protocol as the web platform.

Create a future GitHub repository structure and technical roadmap.

Do not claim Windows or Linux support until actual builds have been produced and tested.

# PART 16 — THE EXACT 380-TASK REQUIREMENT

This requirement is mandatory.

Before major implementation, create a master roadmap containing **exactly 380 individually numbered development tasks**.

Create:

`/planning/HUMANITY-OS-380-TASK-MASTER-ROADMAP.md`

The tasks must cover:

| Workstream | Tasks |
|---|---:|
| 1. Research and humanitarian requirements | 25 |
| 2. Product architecture and technical design | 25 |
| 3. Brand, design system and public website | 30 |
| 4. Core platform and authentication | 35 |
| 5. Database, cloud and synchronization | 40 |
| 6. Field operations and beneficiary management | 40 |
| 7. Finance, grants and supply chain | 35 |
| 8. MEAL, GIS and disaster intelligence | 35 |
| 9. Security, privacy and compliance | 40 |
| 10. Interoperability, AI and developer ecosystem | 25 |
| 11. Testing, performance and reliability | 25 |
| 12. Deployment, documentation and audit | 25 |
| **TOTAL** | **380** |

Every task must have:

- Task number.
- Unique task ID.
- Title.
- Detailed description.
- Deliverable.
- Dependencies.
- Priority.
- Estimated complexity.
- Acceptance criteria.
- Test requirements.
- Status.
- Evidence of completion.

Use the following statuses:

- NOT STARTED.
- RESEARCHING.
- PLANNED.
- IN PROGRESS.
- BLOCKED.
- IMPLEMENTED.
- TESTED.
- VERIFIED.

A task cannot be marked VERIFIED just because a component or placeholder exists.

A task involving an external integration cannot be marked VERIFIED without a real successful integration test or an appropriately scoped verification.

Maintain a live task count.

Create a requirement-to-task traceability matrix connecting the 300 numbered humanitarian requirements to their implementation tasks.

**The 380 tasks are the execution roadmap, not a promise that all 380 will be completed during one coding session.**

Work through them in priority order, continuously update the roadmap and maintain a working product after every milestone.

# PART 17 — DEVELOPMENT EXECUTION ORDER

After completing the research and architecture, start development.

Do not spend the entire project writing documents.

The following sequence is mandatory.

## Phase 0 — Repository inspection

- Inspect the existing repository.
- Identify its framework.
- Inspect existing deployment configuration.
- Identify environment variables.
- Inspect existing integrations.
- Preserve useful existing work.
- Identify the current production deployment.
- Avoid unnecessary rewrites.

Create a baseline report.

## Phase 1 — Research and architecture

- Complete research.
- Produce the 380-task roadmap.
- Produce the requirement traceability matrix.
- Design the database.
- Design the security architecture.
- Design the synchronization protocol.
- Define the module boundaries.
- Define the API conventions.
- Define the event model.

## Phase 2 — Brand and public website

Build the complete institutional website.

Implement the required routes.

Establish the design system.

Make the site production-quality, responsive, accessible and fast.

## Phase 3 — Core cloud application

Implement:

- Authentication.
- Organizations.
- Workspaces.
- Users.
- Permissions.
- Projects.
- Core data models.
- Audit events.
- Cloud database.
- Application navigation.
- Dashboard.

## Phase 4 — First functional humanitarian workflows

Implement working versions of:

- Beneficiary registration.
- Household records.
- Assessment forms.
- Offline field submissions.
- Inventory.
- Procurement requests.
- Grants.
- Expenses.
- Approvals.
- Incident management.
- Reporting.

Use actual database persistence.

## Phase 5 — Disaster intelligence

Integrate available live public feeds.

Build the crisis map.

Build event detail pages.

Implement source attribution, freshness indicators and feed-health monitoring.

## Phase 6 — Advanced platform capabilities

Begin:

- Advanced offline synchronization.
- CRDT research and implementation.
- Inter-agency data exchange.
- Advanced financial controls.
- AI assistance.
- GIS.
- Advanced reporting.
- Privacy-preserving deduplication.

## Phase 7 — Security and reliability

Conduct:

- Authorization testing.
- Tenant-isolation testing.
- API testing.
- Data validation testing.
- Offline recovery testing.
- Synchronization testing.
- Performance testing.
- Dependency scanning.
- Security review.
- Backup and restore testing.

## Phase 8 — Deployment and audit

Deploy the public website and application to the designated domain.

Verify the actual deployment.

Produce the complete audit report.

# PART 18 — THE CRISIS SIMULATION

The `/demo` page is extremely important.

Create a fully interactive humanitarian crisis simulation.

Use a fictional disaster scenario with clearly marked simulation data.

For example:

A major flood affects multiple districts.

The simulation should demonstrate:

1. A disaster event appears on the map.
2. An organization establishes an operational response.
3. Field teams create household assessments.
4. Beneficiaries are registered.
5. Vulnerability assessments are performed.
6. Warehouses record available supplies.
7. A procurement request is created.
8. A distribution plan is generated.
9. Field teams record deliveries.
10. Community feedback is submitted.
11. Indicators update.
12. A donor report is generated.
13. An audit trail records the operational history.

Demonstrate how multiple modules share data.

Use real application workflows wherever implemented.

The demo must work without registration.

Do not use simulated records in production dashboards.

# PART 19 — DESIGN QUALITY AND USER EXPERIENCE

The design must be institutional, sophisticated and exceptionally clean.

It should feel like a product designed for:

- UN agencies.
- Governments.
- International NGOs.
- National NGOs.
- Humanitarian coordination offices.
- Institutional donors.
- Field workers.
- Emergency responders.

Design for different users and technical abilities.

A field worker using a low-cost Android device in a weak-connectivity environment must not experience the same complexity as a headquarters finance director.

Create different navigation and interfaces based on user roles.

Prioritize:

- Accessibility.
- Readability.
- Fast loading.
- Low bandwidth.
- Mobile responsiveness.
- Keyboard navigation.
- Clear error messages.
- Predictable workflows.
- Minimal unnecessary clicks.
- Consistent terminology.
- Multilingual readiness.

Animations must be subtle, purposeful and performance-conscious.

# PART 20 — LIVE DATA AND INTEGRATION RULES

Every integration must have a documented status:

- PLANNED.
- CONFIGURATION REQUIRED.
- CONNECTED.
- WORKING.
- DEGRADED.
- UNAVAILABLE.

For every integration, record:

- Provider.
- Official documentation.
- Authentication method.
- Required credentials.
- API limitations.
- Rate limits.
- Licensing.
- Data freshness.
- Error handling.
- Fallback behavior.

Never:

- Fabricate API responses.
- Generate fake live disaster data.
- Invent satellite imagery.
- Claim a successful connection without testing.
- Display fictional government partnerships.
- Display invented humanitarian impact statistics.
- Claim an official certification without evidence.

A beautiful dashboard with false information is a failure.

# PART 21 — DEPLOYMENT INSTRUCTIONS

The official domain is:

https://humaneos.vercel.app/

You have access to the existing project environment and deployment credentials.

Use the existing configured Vercel account and project where available.

Before deployment:

1. Inspect the current project configuration.
2. Preserve existing environment variables.
3. Confirm the correct project association.
4. Review build configuration.
5. Configure the required production environment variables.
6. Run the production build.
7. Resolve actual build failures.
8. Deploy to the specified production domain.
9. Verify the deployment.
10. Verify all required routes.
11. Check mobile responsiveness.
12. Check console errors.
13. Check application connectivity.
14. Check database connectivity.
15. Check live integrations.
16. Confirm that sensitive credentials are not exposed.

Do not expose the deployment token in source code, client bundles, logs or reports.

Do not overwrite an unrelated Vercel project.

If deployment is blocked by credentials, account permissions or infrastructure limitations, explain the exact blocker rather than pretending deployment succeeded.

The primary production domain must remain:

`humaneos.vercel.app`

# PART 22 — REQUIRED PROJECT DOCUMENTATION

Maintain the following project files:

`/README.md`

`/planning/HUMANITY-OS-380-TASK-MASTER-ROADMAP.md`

`/planning/REQUIREMENT-TRACEABILITY-MATRIX.md`

`/planning/IMPLEMENTATION-STATUS.md`

`/planning/PRODUCT-ROADMAP.md`

`/planning/ARCHITECTURE.md`

`/planning/DATABASE-SCHEMA.md`

`/planning/API-REFERENCE.md`

`/planning/SYNC-PROTOCOL.md`

`/planning/SECURITY-ARCHITECTURE.md`

`/planning/DATA-CLASSIFICATION.md`

`/planning/DEPLOYMENT-GUIDE.md`

`/planning/INTEGRATION-REGISTER.md`

`/planning/TESTING-STRATEGY.md`

`/planning/RISK-REGISTER.md`

`/research/`

`/audits/`

Update the documentation as the implementation changes.

# PART 23 — FINAL TECHNICAL AUDIT REPORT

At the end of the development session, create:

`/audits/HUMANITY-OS-COMPREHENSIVE-AUDIT.md`

The audit must be factual and detailed.

Include:

## 1. Executive summary

What Humanity OS is, what was built and what remains.

## 2. Actual architecture

Explain frontend, backend, databases, cloud services, storage, authentication, APIs and synchronization.

## 3. Development inventory

List every major module and its implementation status.

## 4. Route inventory

List every public and application route and whether it works.

## 5. Functional feature audit

For each implemented feature, state:

- What it does.
- Where it exists.
- Whether it is connected to a real backend.
- Whether it persists data.
- Whether it has been tested.
- What remains incomplete.

## 6. Integration audit

List every external integration and its real status.

## 7. Security audit

Document implemented security protections, remaining risks, tests performed and unresolved vulnerabilities.

Do not claim that the system is secure simply because HTTPS is enabled.

## 8. Performance audit

Report actual measurements where available:

- Build time.
- Page loading.
- Bundle size.
- Core Web Vitals.
- Mobile performance.
- Database performance.
- Offline behavior.

Do not invent measurements.

## 9. Deployment audit

Provide:

- Production URL.
- Deployment status.
- Build result.
- Database status.
- Environment configuration status.
- Route verification.
- Known deployment issues.

## 10. The 380-task progress report

Show:

- Total tasks: 380.
- Completed.
- Implemented but untested.
- Verified.
- In progress.
- Blocked.
- Not started.

## 11. Project completion percentage

Calculate progress using evidence-based task completion.

Use this formula:

`Project completion = Verified weighted implementation work / Total weighted implementation work × 100`

Separate:

- Public website completion.
- Core application completion.
- Backend completion.
- Security completion.
- Offline functionality completion.
- Disaster intelligence completion.
- Integrations completion.
- Overall platform completion.

A completed landing page must not make the entire operating system appear 80% complete.

Do not inflate percentages.

## 12. Remaining work

List every important unfinished feature, missing dependency, unresolved technical risk and required external credential.

## 13. Next development priorities

Identify the next 20 highest-priority tasks.

## 14. Final honesty statement

Explicitly distinguish:

- Fully implemented.
- Partially implemented.
- Demonstration only.
- Planned.
- Not implemented.
- Blocked by external dependencies.

The report must be useful to another senior engineer who takes over the project.

# PART 24 — EXECUTION RULES

These rules are mandatory.

1. Do not start with a generic dashboard template.
2. Do not sacrifice architecture for visual appearance.
3. Do not sacrifice usability for engineering complexity.
4. Do not build hundreds of disconnected placeholder pages.
5. Do not replace functional existing code unnecessarily.
6. Do not invent integrations.
7. Do not use fake statistics.
8. Do not expose sensitive information.
9. Do not put secrets in client-side code.
10. Do not claim features work unless they actually work.
11. Do not skip research.
12. Do not skip the 380-task roadmap.
13. Do not omit any of the 300 numbered humanitarian requirements from the traceability system.
14. Do not mark untested features as verified.
15. Do not stop after creating the landing page.
16. Do not spend the entire session producing documentation without building software.
17. Build working functionality incrementally.
18. Test every critical workflow.
19. Update documentation after meaningful changes.
20. Preserve the existing production deployment until the new version is ready.

If a capability is too advanced for the current implementation session, build its architecture and interfaces where appropriate, document its dependencies, and mark it honestly as planned or incomplete.

Never substitute a decorative mockup for a functional feature.

# PART 25 — THE FINAL OBJECTIVE

Humanity OS must become a unified operating environment in which:

- Field workers can work without internet.
- Organizations can manage their operations.
- Beneficiary information is protected.
- Financial transactions are traceable.
- Grants connect to real operational execution.
- Supplies can be tracked across warehouses and distribution points.
- Communities can report concerns safely.
- Donors can understand where funds go.
- Humanitarian organizations can coordinate.
- Disaster intelligence can inform decisions.
- Institutional knowledge can survive staff turnover.
- Organizations retain control over their data.
- Smaller grassroots organizations can access powerful technology without prohibitive licensing.

We are not building a collection of pretty dashboards.

We are building the infrastructure connecting humanitarian work from the first field assessment to the final verified outcome.

**The long-term ambition is an open, sovereign-capable humanitarian operating system that organizations across the world can trust, adopt, integrate and extend.**

The first release is the beginning, not the end.

---

# YOUR FIRST RESPONSE AND EXECUTION

Start by inspecting the repository and producing:

1. Repository baseline report.
2. Deep research findings.
3. Competitor analysis.
4. Technical architecture proposal.
5. Complete 380-task roadmap.
6. Requirement traceability matrix.
7. Initial database architecture.
8. Security threat model.
9. Development milestones.

Then immediately begin implementation.

Do not wait for another approval after producing the research and architecture unless a genuinely blocking decision requires credentials, a paid external service, a legal decision or an irreversible action.

Use the available tools and existing credentials responsibly.

Keep building, testing, updating and deploying.

**Our target is https://humaneos.vercel.app/**

At the end, provide the comprehensive audit report, actual production URL, actual feature status, actual task completion and the next development priorities.

**Build Humanity OS as a real product. Not a presentation of an idea.**