# Task 1-b — DIVINE UI build (work record)

Cycle: CIVITAS 2026-12-18 DIVINE
Agent: 1-b (UI build)
Date: 2026-12-18

## Files created
- `src/components/civitas/GodEyeTab.tsx` — full DIVINE suite (six sub-tabs, lazy-loaded).

## Files modified
- `src/components/civitas/CivitasApp.tsx` — God Eye tab wiring + dynamic settlement count.
- `src/components/civitas/MapTab.tsx` — precision upgrades (additive).

## GodEyeTab structure
Internal sub-navigation (client state, `role="tablist"`, styled like shell tabs but smaller):
1. **Command** — era rail (chips, from→to, click to filter), province (KP/GB/AJK/FEDERAL) + category (6) filter chips, event feed grouped by era (events assigned to era by year range; unmatched go to "Outside era windows"), per-event: date (font-data, null → "date unverified"), province + category badges, confidence badge (HIGH gold / MEDIUM neutral), description, source count + expandable source list, retrieved date. Bottom: "Source integrity" panel — protocol text from `meta.protocol` with the 14 source classes parsed out of the string (regex) with a hardcoded 14-class fallback.
2. **Figures** — shadcn Input search (name/party/province/role/profileNote), card grid with deterministic warm monogram avatars (hash of id → hue 18–119: gold→olive→emerald, never blue/purple), party + province badges, current role (to=null else last), roles timeline, scrollable public timeline, confidence + source count, profileNote, notes. `meta.privacyNote` footer panel. Empty-data state: "Registry sync in progress — next 57-minute cycle fills this".
3. **Dossiers** — district chip selector (sorted by province), whoRules card (null → "stored as null rather than guessed"), keyFigures list, problems cards (detail null → "detail pending verification"; sources listed when present), winStrategy cards with dashed gold border + "CIVITAS STRATEGY ANALYSIS" chip + numbered actions. `meta.note` footer.
4. **Jobs** — officialStats stat cards (null value → "unknown — not published"; scope/year chips; source + confidence). Live per-second counter: tolerant `parseModelFormula()` accepts object or string forms (base/perSecond/anchor aliases + regex fallbacks); when parsable renders ticking counter (setInterval 1s, tabular-nums gold) labelled "MODELED — transparent extrapolation of official LFS data, not a live statistic" with formula shown; when `modelFormula === null` renders disabled counter card explaining why. Plans = shadcn Collapsible cards (problem, actions, expectedImpact qualitative, horizon, evidenceBasis).
5. **Forecast** — methodology/disclaimer panel with "model output" badge; per region (kp/gb/ajk) gold-fill probability bars on dark track (framer-motion width animation), pct labels (1-dp below 9.5%), drivers, basis line. Empty region → honest "Model cycle pending" state.
6. **Watch** — meta.note panel; incident cards with date (null → "date unverified"), colour-coded type badge, province badge, detail, location (null → "location unverified"), sources toggle, confidence, retrieved.

All sub-tabs fetch via `fetchJson("/data/<file>.json")`, render conditional on selection (fresh fetch on every sub-tab switch), and have distinct loading / empty-data / no-match states.

## CivitasApp wiring
- Lazy import + `{ id: "god-eye", label: "God Eye", hint: "Divine intelligence — figures, dossiers, employment, forecast" }` placed after "party-growth".
- Settlement counts now dynamic: CivitasApp fetches `/data/cities.json` once; `cityCount` flows to Overview hero button (`{cityCount ?? 214} settlements`) and the Cities tab hint (`${cityCount}-settlement intelligence register`, exposed as tab `title` attribute; falls back to the original "214" text while loading).

## MapTab upgrades (additive; layers/layout preserved)
- Province filter chips (All provinces / KP / GB / AJK): filters district polygons + label layer AND settlement markers (city layer rebuilt via `cityRebuildRef`).
- District hover card: absolute-positioned panel (replaces the old sticky tooltip) with name, region·division, pop2023, literacy, winnerParty2024; position clamped to container; cleared on mouseout/mouseleave.
- Settlements toggle renamed from "cities" (behaviour unchanged); infrastructure toggle preserved.
- District labels now gated to zoom >= 7 (`zoomend` handler; verified 60 labels at z7 → 0 at z6).
- Legend overlay (party colours matching PoliticsTab palette + region colours) bottom-left, hidden on mobile; "DATA AS OF 17 DEC 2026 · SOURCES LIVE-VERIFIED" stamp top-right.

## Verification
- `npx eslint src/components/civitas/ src/lib/civitas.ts` → 0 errors, 0 warnings (fixed one `react-hooks/set-state-in-effect` error by deriving selected dossier instead of effect-syncing).
- `dev.log` → clean compiles, no runtime errors.
- agent-browser on http://localhost:3000/: all 13 main tabs render incl. "God Eye"; all 6 God Eye sub-tabs switch correctly (empty states visible while data agent still writes skeletons — correct behaviour); Live Map renders with filter chips + checkboxes, GB filter shows exactly 14 polygons, "All" restores 60; hover card confirmed ("Lower Chitral | KP · Malakand | Pop 2023 320,407 | Literacy 66.1% | 2024 winner PTI"); zoom label gating verified; zero browser page errors / console errors.

## Notes / TODOs for next agents
- None blocked. If the data agent later ships `meta.modelFormula` as a plain string with unsupported syntax, the Jobs counter gracefully stays disabled with the formula shown in text.
