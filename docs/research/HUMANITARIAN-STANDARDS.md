# Humanity OS — Humanitarian Standards & Accountability Research
**Phase Zero · 2026-11-15**

## 1. Standards the product must respect (not implement as software)

**Core Humanitarian Standard (CHS)** — REACH-VERIFIED (corehumanitarianstandard.org/the-standard)
Nine commitments covering: appropriate/relevant assistance, effective/timely response, strengthened local capacity, communication/participation, complaints and learning, staff competence and wellbeing, resource management, continuous learning, resources used ethically. Product mapping: feedback/complaint modules (Humane Pulse/Connect), staff duty-of-care modules (Humane People), audit evidence (Humane Ledger), community participation workflows (Humane Field/Connect). CHS 2024 revision exists — WORKING-KNOWLEDGE, re-verify before citation.

**Sphere Handbook** — BLOCKED-SANDBOX (403), canonical reference
Humanitarian Charter; Protection Principles; WASH, food security, shelter, health minimum standards. Relevance to Humanity OS: needs-assessment forms and indicator libraries should be able to *reference* Sphere-standard indicators without embedding Sphere content wholesale (licensing: Sphere content is CC BY-SA 3.0 — WORKING-KNOWLEDGE, confirm license terms before redistribution).

**IASC guidance** — REACH-VERIFIED (interagencystandingcommittee.org)
Cluster system coordination norms, IASC operational guidance on data responsibility (WORKING-KNOWLEDGE for specific document texts). Product mapping: 3W/4W reporting, cluster exchange, coordination workspaces (Humane Connect).

**OCHA data responsibility** — canonical references: OCHA Data Responsibility Guidelines and the Centre for Humanitarian Data (hdx-related). Flagged WORKING-KNOWLEDGE pending direct fetch. Principles adopted into design: data minimization, purpose limitation, sensitivity classification of location data, aggregation thresholds to prevent re-identification.

**ICRC Handbook on Data Protection in Humanitarian Action** — REACH-VERIFIED (landing page)
2nd edition (2020) per published record (WORKING-KNOWLEDGE). The de-facto reference for: lawful basis in humanitarian action, consent in crisis contexts (power asymmetry makes "freely given" consent hard — the directive's "coerced consent" problem), biometrics caution, data-sharing agreements, DPIAs. Humanity OS privacy design treats this handbook as required reading for Phase 1 privacy engineering.

## 2. Transparency standards to emit

- **IATI** (iatistandard.org, REACH-VERIFIED): activity + transaction XML; version in use today 2.03 (WORKING-KNOWLEDGE, confirm current version page). Planned Humane Grants capability: emit IATI activity files for donor transparency.
- **HXL** (hxl.humanitarianresponse.info, REACH-VERIFIED): `#adm1`, `#affected`, `#targeted`, `#locatio`-family hashtags for CSV/Excel exchange.
- **HDX** (data.humdata.org, REACH-VERIFIED): public dataset publication target with machine-readable licenses.

## 3. Legal and regulatory layer (scoping, not legal advice)

- **GDPR** — applies to EU-linked processing of beneficiary data; humanitarian context raises Art. 6 lawful-basis questions the ICRC handbook addresses. Special-category data (health, religion, biometrics) is the default in protection casework.
- **National data-protection regimes** — Pakistan's context (where the founder operates) has a personal-data-protection bill ecosystem in flux (WORKING-KNOWLEDGE — legal counsel required before any compliance claim). Kenya DPA 2019, Nigeria NDPA 2023, Türkiye KVKK commonly apply where agencies operate (WORKING-KNOWLEDGE).
- **No compliance or certification claims** will be displayed anywhere (site, docs, product) until independently achieved. This is a hard rule from the original directive.

## 4. Product design implications (traceability)
1. Consent must be granular, revocable and *recorded as events* (directive Module 5 #47).
2. Sensitivity classification is a first-class data attribute, not a UI label.
3. Location precision for beneficiaries is a dangerous capability — default to coarse aggregation; exact coordinates are restricted and audited.
4. Accountability modules (complaints, whistleblower) must protect the reporter (retaliation risk — innovation gap #73).
5. Every transparency export (IATI/HDX) must pass a privacy review gate that strips personal data by default.
