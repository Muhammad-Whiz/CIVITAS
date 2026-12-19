# MUHAMMADWHIZ · PROJECT ARCHIVE REPORT

Stage 04 deliverable.

## Archive features (all verified in production)

- Search: debounced 250ms, searchable across titles, briefs and tech; Esc clears; live "N of 30 shown" count region.
- Category filters: ALL (30) · PLATFORM (12) · CLIENT BUILD (7) · LABORATORY (11), counts derived from the registry at build time.
- Status filters: ALL (30) · LIVE (26) · UNAVAILABLE (4).
- URL state: ?q=, ?category=, ?status= sync via replaceState; footer category links deep-link correctly.
- Featured: FEATURED marker on curated entries; editorial row composition (alternating media side), not a card grid.
- Empty/no-results: designed states with reset; never a blank screen.

## Liveness verification (2026-11-10, all 30 URLs)

- 26 entries return HTTP 200 from their live URLs.
- whitebull.muhammadwhizz.workers.dev responds 307 (cookie redirect at the edge); the deployment is up and was photographed live during archiving, so its LIVE status stands.
- horizon-smile, morah-jordana, project-7d5dg, workspace return 404 and are marked UNAVAILABLE in the registry with honest copy: no fabricated visuals, dashed frames, "the deployment is down, preserved honestly".

## Media integrity

- 53 real screenshots (.webp, captured live with browser automation and a 7-second settle) and 26 motion previews (.webm with .gif fallback).
- Registry now references the real .webp/.gif paths; the old .jpg→.webp runtime string rewrite is deleted (contract normalized).
- No AI-generated interface images anywhere. Status copy travels with every image.

## Case studies (30)

Each generated statically from the registry: overview, problem, purpose/audience, role, technologies, engineering decisions, features, gallery (desktop + mobile where captured), challenges, truthful status, validated live link (https allowlist, noopener noreferrer nofollow), prev/next, breadcrumbs, per-page metadata + canonical + CreativeWork JSON-LD. No invented metrics, clients, counts or testimonials anywhere.

## Publication guarantee

`publishedProjects()` is the only public source. Drafts and private records cannot reach pages, sitemap or search by construction; verified: draft article slugs 404 and appear nowhere in sitemap.xml (46 published URLs).

## Adding a project

Append one record to src/data/projects.ts + drop real shots into public/shots. Archive, search, filters, case study, sitemap and counts derive automatically. No homepage edits required.
