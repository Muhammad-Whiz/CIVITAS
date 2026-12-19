# S02-B — Work Archive + Case Study Routes · Work Record

Agent: S02-B
Scope: `/work` archive route, `/work/[slug]` case study template (Next.js 16 App Router, Tailwind 4, TypeScript).
Status: COMPLETE — all routes verified, lint clean.

## Files created (assigned outputs)

1. `src/app/work/page.tsx` — server component
   - `pageMeta({ title: "Work", description: "The complete project archive of MuhammadWhiz: 30 deployments across platforms, client builds and laboratory experiments, each with its verified status.", path: "/work" })`
   - `min-h-screen flex flex-col` wrapper, `SiteHeader`, `<main class="flex-1 pt-32">`, `SiteFooter`.
   - `PageIntro` index `W·01`, kicker "The archive", title "Thirty deployments. *One river.*" (serif-italic rose), lede.
   - Serializes `publishedProjects()` to plain objects and passes to the client island.

2. `src/app/work/work-archive.tsx` — `"use client"` island
   - Props: `ArchiveItem[]` (slug, title, category, status, year, tagline, tech, shots.desktop/mobile/gif, featured, url, accent).
   - URL is the single source of truth for `q / category / status`: read via `useSyncExternalStore` (hydration-safe; server snapshot `""`), patched with `history.replaceState` + manual notify. No router churn, no setState inside effects.
   - Search: sr-only label, debounced 250ms into URL, Esc clears, `aria-describedby="archive-count"`; count region is `aria-live="polite"`.
   - Category chips (ALL/PLATFORM/CLIENT/LAB) and status chips (ALL/LIVE/UNAVAILABLE) with counts from data, all `<button aria-pressed>`.
   - Editorial rows (not a card grid): stable archive index (mono), `display-slide` title linking to dossier, category · year · `StatusToken`, tagline in `body-copy`/muted-2, "FEATURED" `label-sm` rose marker when `featured`, "READ THE DOSSIER" `next/link`, `ExternalLink` live-site link only when `safeExternalUrl(url)` is truthy.
   - Thumbnails alternate sides (md+), ~320px, `aspect-[16/10] object-cover object-top`, lazy, `shots.desktop.replace(".jpg", ".webp")`.
   - Unavailable/no-shot entries: `offline-frame` + "SITE UNAVAILABLE / ARCHIVED HONESTLY", no fabricated visuals.
   - Empty-archive state and no-results state with RESET FILTERS button (clears q/category/status).
   - Rows separated by `Rule`; `archive-row` hover shift; `--accent` custom property per row.

3. `src/app/work/[slug]/page.tsx` — case study template (server)
   - `generateStaticParams()` from `publishedProjects()`; `export const dynamicParams = false` (unknown slugs 404 via `notFound()`).
   - `generateMetadata` → `caseStudyMeta({ title, description: tagline + " " + year, slug })`, guarded by `findPublished` (returns `{}` when missing).
   - Breadcrumbs (Home / Work / Title), hero (`display-section` title, `StatusToken`, mono category/year/role row, tagline lede), hero screenshot in `shot-frame` (bg-ink-3, border-line, `--accent` ticks).
   - Sections C·01 Overview (description paragraphs) · C·02 The problem · C·03 Purpose and audience · C·04 My role (+ `relation` note when present) · C·05 Technologies (chips) · C·06 Engineering decisions (up to 3 features reframed as decisions; fewer when fewer exist) · C·07 Features (F·nn markers) · C·08 Interface gallery (desktop + mobile, captions "Photographed live, desktop/mobile") · C·09 Challenges · C·10 Status + live CTA.
   - Live CTA: `ExternalLink` `btn-pill` "VISIT THE LIVE SITE ↗" for live; "LIVE SITE (CURRENTLY UNREACHABLE)" muted-but-real link for unavailable; "No verifiable external link on file." when unsafe.
   - Prev/next via `neighbours(slug)` (`next/link`, Rule-separated).
   - JSON-LD `CreativeWork` (name, description, safe url with canonical fallback, author MuhammadWhiz, dateCreated) via `<script type="application/ld+json">`.
   - All derived copy honest: no invented metrics/user counts/testimonials, no new em dashes; retired entries assert no features and the copy says so.

## Supporting file created (spec deviation, flagged)

4. `src/components/layout/site-header.tsx` — **created because it did not exist** (task listed it as a mandatory read and my pages must render `<SiteHeader />`; no parallel agent had produced it). Minimal, token-bound, server component: fixed `nav-blur` bar, Signature + WHIZ brand → `/`, `primaryNav` links (index numerals) from `config/site.ts`, CORRESPOND chip → `/contact`. If S02-A later lands a fuller header, mine can be replaced 1:1 (named export `SiteHeader`).

## Verification (curl, localhost:3000)

| Route | Status |
|---|---|
| `/work` | 200 |
| `/work/whitebull` | 200 |
| `/work/orsonero-coffee` | 200 |
| `/work/pine-ledger` | 200 |
| `/work/minesheet` | 200 |
| `/work/kuze` | 200 |
| `/work/my-project` | 200 |
| `/work/horizon-smile` (unavailable) | 200 |
| `/work/project-7d5dg` (unavailable) | 200 |
| `/work/nonexistent-slug` | **404** ✓ |

Content markers confirmed in HTML: `/work` renders intro + search + 7 `aria-pressed` chips + 7 FEATURED markers + 4 honest offline frames; case studies render C·01–C·10 (C·06 omitted on retired entries with no real features), CreativeWork JSON-LD, prev/next links, live CTA.

## Lint

`bun run lint` → **exit 0, no errors, no warnings** (only pre-existing BABEL note for `src/assets/font-data.ts`, unrelated). One iteration was needed: the first island draft called setState synchronously inside a mount effect (`react-hooks/set-state-in-effect`); refactored to `useSyncExternalStore` + render-time state adjustment + debounced `patchUrl`, which is both lint-clean and hydration-safe.

## Notes for next agents

- `SITE-header` import contract: named export `SiteHeader` from `@/components/layout/site-header` (mirrors `SiteFooter`).
- The sandbox dev server was found dead mid-session and reaped detached relaunches between tool calls; verification was therefore executed as launch+curl within single shell sessions. Results above are real responses from Next.js 16.1.3 (Turbopack).
- Footer links `/work?category=platform|client|lab` are honoured by the island (URL-read on hydration), as is `?q=` and `?status=`.
