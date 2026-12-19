# Task 4-b : Reskin of secondary routes into the EDITION 03 cinematic language

Agent : 4-b (cinematic reskin, secondary routes)
Scope : about, ventures (index + slug), thinking (index + slug), humanity, contact (page + form), privacy, terms.

## Files changed (10)

1. `src/app/about/page.tsx` — full rewrite.
   - Obsidian hero: SectionLabel "S.01 · Profile", headline-mix "THE OPERATOR / behind the house." (em in oxblood), serif italic champagne subline "Muhammad : design and engineering in one pair of hands.", mono meta row (location, independent software, est., live count from registry).
   - Ivory dome chapter (`dome halftone bg-paper`, data-theme light via [data-theme=light] hairlines): WordScrub manifesto, two body-copy columns, ledger of thin giant numerals via CountUp (projects.length / platformCount / clientCount / labCount from `@/data/projects`, i.e. 30 / 12 / 7 / 11, never hard-coded), "present tense" paragraph with links to /ventures, /work, /humanity.
   - Oxblood principles chapter: 6 marker-diamond rows (Ship real software, Archive with the true status, One pair of hands end to end, Motion serves meaning, Honest states only, Craft over noise).
   - Slim closing band on obsidian-2: SectionLabel "S.04 · Correspondence" + `<Connect email="muhammadwhizz@gmail.com" />`.
   - metadata export preserved verbatim (pageMeta, routes.about).

2. `src/app/ventures/page.tsx` — full rewrite.
   - Obsidian hero: "GROWN IN THE OPEN, / not launched." + mono meta (record count from data, states declared, not a registered company).
   - S.02 state legend: 4-cell hairline grid with honest lines (Deployed and maintained / A working prototype / Under construction / An ambition on paper).
   - Groups rendered from `ventureStates()` (only non-empty states), each venture as a row: StateChip (active = status-live dot, experimental/in-development = champagne, planned = muted), caps name (links to case file when projectSlug present, else plain), tagline, description, started year, case-file / live-site mono links (safeExternalUrl), planned rows quieter.
   - Closing band links back to /work as a giant caps hand-off with the "adding a venture is adding a record" principle line.
   - metadata preserved verbatim.

3. `src/app/ventures/[slug]/page.tsx` — visual rebuild, logic preserved.
   - `dynamicParams = false`, `generateStaticParams` (full ventures list), `generateMetadata` (pageMeta with venture.name / tagline) kept exactly.
   - Same detail pattern as work/[slug]: halftone hero, splitTitle two-line caps title (second line text-oxblood-2), mono meta row + StateChip, serif italic champagne tagline; 4-cell meta grid (State / Started / Case file / Live site hostname or "No safe address on file"); "The record" chapter with WordScrub description + FigNote; honest note when no case file and no live URL; prev-next band between ventures (wrap-around, splitTitle names, mono state · year), "All ventures" link.

4. `src/app/thinking/page.tsx` — full rewrite.
   - Guard preserved exactly: only `publishedArticles()` from `@/data/articles` consulted.
   - Obsidian hero: "Notes from / the workbench." (accent word taken from the existing copy) + mono meta ({n} published, drafts never shown).
   - Rows for published entries (mono date + reading time, caps title, muted summary, read link); honest empty state when zero published: "Nothing published yet. The bench is full though." + existing drafting copy + info-card link to /work. Current data has 0 published, so the empty state renders.

5. `src/app/thinking/[slug]/page.tsx` — visual rebuild, guard preserved.
   - `dynamicParams = false`, `generateStaticParams` over publishedArticles() ONLY, `generateMetadata` via findArticle (double-checks the publication guard), notFound() on miss: all kept verbatim.
   - splitTitle caps title hero, mono meta row (date · reading time · published as written), WordScrub lead paragraph + prose-measure body-copy remainder, colophon, prev-next band between published essays (renders only when more than one exists).

6. `src/app/humanity/page.tsx` — full rewrite, copy reused from the previous page.
   - Obsidian hero: "THE HUMAN / side." + champagne serif "Technology in service of people." + honest status chip (status-development dot, "A direction, not yet a platform") + "No launch dates · No impact claims".
   - Ivory dome chapter: WordScrub thesis lead, Pine Hills practice paragraphs (verbatim reuse), three blueprint cells (Readable records / Honest statuses / Systems that outlive their authors), thesis closing paragraph.
   - Obsidian direction chapter: headline-mix "A ladder, / not a launch." + the 3-rung ladder verbatim + closing line.
   - Slim closing band: SectionLabel + `<Connect email={site.email} />` (hello@muhammadwhiz.com from config).

7. `src/app/contact/page.tsx` — full rewrite.
   - min-h-[88svh] obsidian hero: "ONE DIRECT / line." + existing lede verbatim; ivory dome band holding `<Connect email={site.email} />`; subjects dl + what-to-expect (verbatim) on the left, restyled ContactForm on the right, mono privacy note linking /privacy.
   - metadata preserved verbatim.

8. `src/app/contact/contact-form.tsx` — restyled, logic intact.
   - API call to `/api/contact` unchanged (same payload incl. honeypot `company_website`); clientValidate, refs, focus-on-error, server field-error mirroring, reset flow all unchanged.
   - New skin: mono labels, transparent inputs `border-b border-line focus:border-champagne`, solid ivory submit `rounded-none bg-paper text-ink hover:bg-champagne`, mono success state (status-live "Received" chip + mono copy) and mono champagne failure text, hairline select with ink options.

9. `src/app/privacy/page.tsx` — restyle only, all legal text verbatim (summary, quiet list dl, hosting/contact/no-sale paragraphs, external links, one address, Last updated 2026-11-10). Editorial obsidian: SectionLabel chapters S.01–S.06, bold sans uppercase h2s, prose-measure body copy, mono meta, slim mono closing band (terms cross-link + back to work).

10. `src/app/terms/page.tsx` — restyle only, all legal text verbatim (summary, content terms dl, external links, warranties, trademarks, governing notes, questions, Last updated 2026-11-10). Same chapter system S.01–S.08 + mono closing band.

## Preserved exports / contracts

- All `metadata` / `generateMetadata` exports kept intact (pageMeta signatures unchanged).
- `ventures/[slug]`: `dynamicParams = false` + `generateStaticParams` unchanged.
- `thinking/[slug]`: `dynamicParams = false`, publication guard (publishedArticles-only params + findArticle double-check) unchanged; draft slugs still 404.
- `contact-form.tsx` still exports `ContactForm` consumed by `contact/page.tsx`; POST `/api/contact` contract unchanged.
- No components mounted twice: the global `<Chrome/>` HUD from layout.tsx is the only nav; no page adds a header/footer. Footer links remain home-only; secondary pages end with slim closing bands.
- Dropped from the reskinned pages (verified unused elsewhere in these files only): `PageIntro`, `Rule`, `Breadcrumbs`, `StatusToken` (kit) imports that belonged to the EDITION 02 layout; the kit components themselves remain in use by other routes.

## Data honesty

- No invented copy: counts computed from `@/data/projects` (30 deployments, 12 platforms, 7 client builds, 11 lab entries, live count), ventures/articles rendered from `@/data/ventures` + `@/data/articles`.
- Emails: about closing uses muhammadwhizz@gmail.com per brief; humanity + contact use `site.email` (hello@muhammadwhiz.com) from `@/config/site`.

## Verification results

- `bun run lint`: PASS (no errors; only a pre-existing BABEL size note for src/assets/font-data.ts).
- curl 200: /about, /ventures, /ventures/white-bull-markets, /ventures/humanity-os, /thinking, /humanity, /contact, /privacy, /terms. Also 200: /, /work. 404 as designed: /thinking/why-status-honesty-wins (draft guard), /ventures/does-not-exist.
- Em dash grep (`—`) across src/app/{about,ventures,thinking,humanity,contact,privacy,terms}: zero matches.
- Rendered-marker spot checks passed on every page (headline-mix lines, empty state, state chips, Connect emails, dome classes, word-scrub, form island).
- /work page still links to /contact (unchanged file), link resolves.
- dev.log: clean compiles, no runtime errors.
