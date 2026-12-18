# Humanity OS — MVP Definition (Phase 2 target)
**Honest rule: the MVP is the smallest system where field and back-office share one real data model.**

## In the MVP
1. Organization/workspace/user/role management (org creation, invitations, RBAC).
2. Beneficiary + household registration (dedup, consent capture, household dependency).
3. Assessment forms (XLSForm-class: skip logic, GPS, multimedia, multilingual).
4. Offline persistence + resumable sync for the above (the ADR-002 engine, document class).
5. Inventory + warehouse basics (receipt, dispatch, FEFO).
6. Procurement requests + approval workflow.
7. Grant + budget + expense records with cost centers.
8. Operational incidents with map placement.
9. Audit log + organizational dashboard.
10. Public site + feed-backed crisis watch panel (USGS-class verified feeds only).

## Explicitly not in the MVP
Biometrics · mobile-money disbursement · IATI emitter · AI features · CRDT mesh · desktop clients · protection module (Phase 3 — it deserves full threat modeling) · multi-currency reporting depth beyond basic · donor portals.

## MVP acceptance bar
- The directive's offline scenario passes end-to-end (airplane-mode → restart → sync → reconcile).
- Tenant isolation tests pass.
- Zero fabricated data anywhere.
- A real NGO could run a single distribution cycle in it (pilot bar).
