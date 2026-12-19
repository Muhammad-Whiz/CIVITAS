# Task 3-a — Archive page + case study pages (sites routes)

Agent: case-study/archive page builder
Date: 2026 dev session

## Files written (only these)
1. `src/components/sites-filter.tsx` — "use client" live archive filter (kind tabs with computed counts, country select, debounced search synced to `?q=` via router.replace, alphabetical grid of ProjectCard, empty state + reset).
2. `src/app/sites/page.tsx` — server page: metadata (title "The Archive — Every Live Build", canonical /sites, og /og/og.png 1200x630), itemListJsonLd + breadcrumbs JSON-LD, PageHead hero, Suspense-wrapped SitesFilter, CtaBand.
3. `src/app/sites/[slug]/page.tsx` — server component: generateStaticParams over all projects, generateMetadata with Promise params (Next 16), breadcrumb row, badges (kind/year/"Live now"), dl facts (Client/Location/Year/Role/Stack), live + optional Vercel mirror buttons, The build / The hard part / What ships sections, f.webp + m.webp gallery with fs existence guard, prev/next byName, "More from the archive" 3 cards, caseStudyJsonLd.

## Verification
- `bunx tsc --noEmit` passes (note: `bun run lint` is broken in this repo — Next 16 removed `next lint`; script says "Invalid project directory: lint").
- Data verified by script: 40 projects; kinds platform 18 / client 20 / lab 2; countries computed (7 incl. "Global").
- Asset audit over all 40 slugs: d.webp, f.webp and og/{slug}.jpg all present; exactly one missing asset: `public/shots/youth-office-event-entry/m.webp` → case study page renders the mobile figure only if the file exists (fs check at render time), so no broken image.

## Notes / mismatches found
- `countries` export yields 7 distinct values (Global, Indonesia, Italy, Latvia, Pakistan, Saudi Arabia, USA) while marketing copy says "6 countries" — copy kept as specced; dropdown computes from data.
- `byName` is a comparator fn (a,b) — used with `[...projects].sort(byName)` everywhere (grid, prev/next, more-grid) so ordering is consistent.
- 38 of 40 projects have empty `mirrorUrl` → mirror pill conditionally rendered.
- Did NOT touch nav/footer/layout/globals; CtaBand reused as page ending (layout already renders global footer).
