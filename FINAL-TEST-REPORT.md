# MUHAMMADWHIZ · FINAL TEST REPORT

Stage 05 deliverable. Execution date: 2026-11-10. Every result below was actually run.

## Route matrix (production)

| Route | Status | Route | Status |
|---|---|---|---|
| / | 200 | /humanity | 200 |
| /about | 200 | /contact | 200 |
| /work | 200 | /privacy | 200 |
| /work/orsonero-coffee | 200 | /terms | 200 |
| /ventures | 200 | /styleguide (noindex) | 200 |
| /ventures/white-bull-markets | 200 | /sitemap.xml | 200 |
| /thinking | 200 | /robots.txt | 200 |
| /work/does-not-exist | 404 ✓ | /ventures/nope | 404 ✓ |

## Functional

- Archive search: debounced, Esc-clears, live count, no-results + reset states built.
- Filters: category (12/7/11) and status (26/4) counts derived from data; URL params sync (?category= links in footer work).
- Case studies: 30 generated statically; prev/next navigation; JSON-LD; gallery desktop+mobile; unavailable projects shown honestly with dashed frames, no fake visuals.
- Contact endpoint: 415 (wrong content type), 413 (oversized), 429 + Retry-After (6th rapid request), 400 with field pointer (invalid email/short message), silent 200 honeypot, 200 success.
- Navigation: every header/footer/menu link resolves 200; active states; overlay focus management verified in browser.
- Hero: signature draw, orbit seal, magnetic CTAs render; ENTER THE RIVER scrolls in-page; THE FULL ARCHIVE → /work; ABOUT ME → /about.

## Visual (browser screenshots, 7s settle)

- Desktop 1440: hero, capabilities, ventures chapters, /work archive — all correct.
- Mobile 390: header, hero, about, capabilities, ventures — all correct, no horizontal overflow.
- Production: home + /work re-verified post-deploy with screenshots.

## Console

Clean on localhost and production. The only console entries during testing were environment noise from the automation browser profile (extension-related), not site code.

## Hydration / lint

ESLint clean (only a pre-existing BABEL size note on a data asset). No hydration warnings observed during navigation.

## Project URL liveness (Stage 04)

All 30 registry URLs re-verified: 26 respond 200 (whitebull responds 307 to its own root — a Workers cookie redirect; it rendered correctly during screenshot archiving, status stays live); horizon-smile, morah-jordana, project-7d5dg, workspace return 404 and are marked unavailable in the registry. Registry statuses are truthful.

## Regression

Homepage preloader, river, dossier, command palette, starfield, Lenis smooth scroll: all intact after the redesign. ERP-era remnants in the working tree are unreferenced and unbundled.
