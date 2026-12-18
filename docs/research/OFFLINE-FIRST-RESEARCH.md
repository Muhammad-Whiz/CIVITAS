# Humanity OS — Offline-First Research
**Phase Zero · 2026-11-15**

## 1. Precedents that prove the pattern
- **ODK Collect / KoboCollect / Enketo**: offline form filling with queued submissions, GPS, multimedia; resumable uploads to Central/Kobo servers. Documented, battle-tested for a decade (REACH-VERIFIED docs portals; capability WORKING-KNOWLEDGE). Lesson: offline *forms* are solved; offline *operations* (finance approvals, stock movements, case workflows) are not.
- **CommCare**: offline case longitudinal tracking on Android with device-local DB and background sync (WORKING-KNOWLEDGE). Lesson: shared-device workflows and case conflict resolution are the hard parts.
- **DHIS2 Android**: offline aggregate data capture app (WORKING-KNOWLEDGE). Lesson: national-scale users tolerate restrictive offline models; grassroots users will not.

## 2. The honest technical envelope (browser PWA, Phase 1–2)
| Concern | Reality | Design consequence |
|---|---|---|
| Storage durability | IndexedDB/OPFS can be evicted under storage pressure (esp. iOS Safari) | Export-to-file safety valve; "data at risk" indicator; encourage native phase for long disconnects |
| Quotas | ~60% disk Chromium, less on Safari (WORKING-KNOWLEDGE) | Media stored by reference; downscale photos before queue |
| Clock skew | Offline device clocks drift | Server-assign event times; keep client captured_at as separate field |
| Sync conflicts | CRDTs merge documents, not relational constraints | Split: CRDT docs vs ledger LWW+server reconcile (ADR-002) |
| Background sync | Background Sync API unsupported on Safari/iOS | Sync on app open + manual "sync now"; no silent guarantees |
| Battery/thermal | Continuous geo + camera heavy | Explicit permission model; no silent tracking (directive Part 9-D) |

## 3. Sync architecture sketch (to be proven in Phase 1 spike)
1. Every mutation creates an **event** (append-only, hash-chained) locally.
2. Events carry client timestamp + monotonic device counter + device ID.
3. Push: batched, resumable, idempotent (event UUID dedupes).
4. Pull: server-ordered event stream per workspace cursor.
5. Reconciliation: server validates constraints; rejected events become **compensating events** (never silent edits of financial history — directive Pillar B).
6. Conflict UX: field-visible resolution cards, not hidden merges.
7. Media: signed-URL resumable uploads, checksum verified.

## 4. Test requirements carried into roadmap (HOS-3xx)
Airplane-mode creation → app kill → device restart → reconnect → integrity verify → dashboards reconcile. This exact scenario is an acceptance criterion on multiple sync tasks; "offline support" will never be claimed from a cached homepage.

## 5. Mesh / P2P (Phase 5+ research, not a claim)
WebRTC peer exchange with CRDT payloads is technically feasible; NFC/BLE require native shells. Field value is real (camps with zero connectivity), but engineering risk is high. Tracked as research tasks, explicitly labeled experimental.
