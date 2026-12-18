# Humanity OS — Competitor Analysis
**Phase Zero · 2026-11-15 · Claims legend: REACH-VERIFIED / WORKING-KNOWLEDGE / ASSUMPTION (see RESEARCH-SOURCES.md)**

Rule: we do not invent weaknesses. Each entry records what the product is, what it demonstrably does (per its own published material), and where the *scope boundary* lies relative to Humanity OS's ambition. A scope boundary is not a defect.

## 1. Field data collection

**KoboToolbox** — WORKING-KNOWLEDGE (site 403 in sandbox; docs known)
- What it is: free/low-cost data collection toolkit grown out of the Harvard Humanitarian Initiative; XLSForm-based; offline collection via Enketo web forms and KoboCollect (ODK-fork lineage); hosted at kobotoolbox.org / eu.kobotoolbox.org.
- Documented strengths: mature offline forms, strong NGO adoption, multilingual forms, generous free tier for humanitarian users.
- Scope boundary: it is a *form-and-submission* platform. Beneficiary case management, multi-currency finance, warehouse logistics, grant lifecycles and cross-agency coordination live outside it. Aggregation exports to spreadsheets/databases rather than operating as the organization's system of record.

**ODK (Open Data Kit)** — REACH-VERIFIED (getodk.org + docs.getodk.org)
- What it is: open-source suite (ODK Central server, ODK Collect Android app, XForms standard via ODK XForms spec).
- Documented strengths: self-hostable Central with REST API, open licensing, offline-first Collect, the de-facto XForms ecosystem root.
- Scope boundary: same class as Kobo — collection, not organization-wide operations.

**CommCare (Dimagi)** — REACH-VERIFIED (dimagi.com/commcare)
- What it is: mobile case-management platform for frontline workers; offline apps; case longitudinal workflows; commercial + free tiers for eligible users.
- Documented strengths: longitudinal case tracking on Android, mature offline model.
- Scope boundary: case-focused; not a finance/procurement/grant system.

**SurveyCTO / ONA / Magpi** — WORKING-KNOWLEDGE
- Commercial collection platforms in the same class; scope boundary identical to Kobo/ODK.

## 2. Health and program information systems

**DHIS2** — REACH-VERIFIED (dhis2.org)
- What it is: open-source health information system platform maintained by the HISP centre at the University of Oslo; deployed at national scale in 70+ countries per published material (claim flagged WORKING-KNOWLEDGE until dhis2.org in-use page is re-checked).
- Documented strengths: aggregate +Tracker (case-level) programs, analytics, national scale, strong data-model discipline.
- Scope boundary: health-data oriented; procurement, grants, multi-currency ledger, warehouse operations and donor compliance are out of scope. Deep health customization makes it heavy for small NGOs.

**ActivityInfo** — REACH-VERIFIED (activityinfo.org)
- What it is: M&E/partner data platform by BeDataDriven; form-based reporting with database-style aggregation, multi-partner workspaces, used widely in coordination and cluster reporting.
- Documented strengths: sub-national indicator aggregation, partner collaboration, offline database design.
- Scope boundary: indicator/reporting nucleus; not field collection (supports linking), not finance/supply/ID.

**Primero** — WORKING-KNOWLEDGE (site 000 in sandbox)
- UNICEF-linked child protection case management (successor in the CPIMS family). Purpose-built for sensitive casework with strict access models — the strongest precedent for what Humane Protect must respect; it is not an enterprise-wide OS.

**OpenMRS / Sahana Eden** — OpenMRS BLOCKED-SANDBOX; Sahana REACH-VERIFIED
- OpenMRS: open-source medical records platform (health vertical). Sahana Eden: classic open-source disaster/relief management (notably referenced in crisis IT literature); maintenance cadence and modern UX are the known concerns flagged in humanitarian-tech literature — treated as WORKING-KNOWLEDGE, not asserted as fact without re-verification.

## 3. Enterprise back-office sold to NGOs

**SAP / Oracle NetSuite / Microsoft Dynamics / Salesforce (Nonprofit Cloud)** — WORKING-KNOWLEDGE
- What they are: general ERP/CRM platforms with nonprofit editions and partner ecosystems (Salesforce's Nonprofit Success Pack is the best-documented).
- Documented strengths: real finance/ERP depth, donor CRM, integrations marketplace.
- Scope boundary: built for office connectivity, not field-first offline operations; implementation costs commonly reach six-to-seven figures with partners (WORKING-KNOWLEDGE — must be substantiated with published pricing cases before external use); beneficiary protection casework and humanitarian data responsibility are not native.

## 4. Coordination and transparency infrastructure (complements, not competitors)

- **HDX (OCHA)** — REACH-VERIFIED: open humanitarian dataset exchange. Humanity OS should publish to HDX, not compete with it.
- **HXL** — REACH-VERIFIED: hashtag standard (#adm1, #affected + types) for spreadsheet-class data exchange. Native HXL output is a planned Humanity OS capability.
- **IATI** — REACH-VERIFIED: XML transparency standard for aid activity/transaction reporting. Donor-reporting syndication should emit IATI activity files.
- **GDACS / ReliefWeb / Copernicus EMS / USGS** — see DISASTER-INTELLIGENCE-RESEARCH.md.

## 5. Comparison matrix (capability classes)

| Capability class | Kobo/ODK | CommCare | DHIS2 | ActivityInfo | ERP/CRM (SAP/MS/ SF) | Primero | Humanity OS (planned) |
|---|---|---|---|---|---|---|---|
| Offline form collection | ● | ● | ◐ | ◐ | ○ | ◐ | ● planned |
| Case/protocol management | ○ | ● | ◐ (Tracker) | ○ | ○ | ● | ● planned |
| Beneficiary ID/consent/dedup | ○ | ◐ | ○ | ○ | ◐ | ◐ | ● planned |
| Multi-currency ledger | ○ | ○ | ○ | ○ | ● | ○ | ● planned |
| Grants/logframe/budget linkage | ○ | ○ | ◐ | ◐ | ◐ | ○ | ● planned |
| Supply chain/warehousing | ○ | ○ | ○ | ○ | ● | ○ | ● planned |
| MEAL aggregation/indicators | ◐ | ◐ | ● | ● | ◐ | ◐ | ● planned |
| Interoperability (IATI/HXL/HDX) | ◐ (exports) | ○ | ◐ | ◐ | ◐ | ○ | ● planned native |
| Sovereign/self-host deployment | ● (ODK) | ◐ | ● | ◐ | ● | ◐ | ● planned |
| Field-first low-literacy UX | ◐ | ◐ | ○ | ○ | ○ | ◐ | ● planned |

● strong documented fit · ◐ partial/adjacent · ○ outside scope
Legend: this matrix classifies *published scope*, not quality. No claims are made about reliability or superiority of any product.

## 6. Verified opportunity statement
No single documented product spans **collection + beneficiary ID + protection casework + multi-currency finance + grants + supply + MEAL + inter-agency exchange under one offline-first, data-sovereign architecture**. Organizations bridge these worlds with CSV exports, spreadsheets and manual re-entry (the "spreadsheet glue" pattern our own field hypothesis asserts — ASSUMPTION to be validated with field interviews before external claims).
Humanity OS's differentiation is therefore *integration breadth + field-first execution + sovereignty*, not replacing DHIS2's national health analytics or ODK's form engine (we integrate with both, Part 5 Pillar D of the original directive).
