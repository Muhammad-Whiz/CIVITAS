# Humanity OS — Data Sovereignty Research
**Phase Zero · 2026-11-15**

## 1. Deployment ladder (directive Pillar C, expanded)
1. **Managed cloud (today's home: Vercel + managed Postgres)** — fastest iteration; acceptable for public site and non-sensitive demo; NOT the final home for sensitive beneficiary records.
2. **Single-tenant organizational deployment** — dedicated stack per org (Phase 3+); region-selectable.
3. **Regional data residency** — EU/AFRICA/ASIA region pinning of DB + object storage; documented residency map per org.
4. **Local server deployment** — a "field server" appliance profile (Phase 5): one box in the camp/office running the sync core; syncs to cloud when uplink exists.
5. **Air-gapped deployment** — research topic (Phase 5+): full offline lifecycle + physical media exchange; honest engineering risk documented.
6. **Organization-held keys** — envelope encryption with org-provided KMS keys (research; Phase 4+).

## 2. Residency and law
- GDPR exposure for EU-linked processing; special-category defaults in protection data.
- National regimes (Kenya DPA, Nigeria NDPA, Pakistan's evolving PDPB ecosystem) — WORKING-KNOWLEDGE; jurisdiction checklist per org is a Phase 1 deliverable with legal counsel, not a software checkbox.
- ICRC handbook as the humanitarian data-protection reference (REACH-VERIFIED landing; content WORKING-KNOWLEDGE).

## 3. Portability and exit (designed from day one)
- Full export: JSON event stream + CSV views + media archive (checksummed).
- Deletion: org-initiated purge with certificate of deletion; backups age out on documented schedule.
- The open protocol (Humane Protocol module) exists partly so exit is credible: schemas public, no proprietary lock-in formats.

## 4. What we will NOT do
- Not claim "your data is encrypted with your keys" until org-held keys actually ship.
- Not claim air-gap support until tested builds exist.
- Not make Vercel a dependency of the *data plane*; it is the application edge (Phase Zero) only.
