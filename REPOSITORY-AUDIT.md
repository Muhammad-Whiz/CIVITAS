# MUHAMMADWHIZ · REPOSITORY AUDIT

Stage 00 deliverable. Read-only inspection, performed 2026-11-10. No files modified.

## 1. Summary

The repository is a Next.js 16 (App Router, React 19, TypeScript 5) single-page portfolio for the WHIZ identity, deployed on Vercel at muhammadwhiz.vercel.app. Working tree is clean on branch `main` with 49 commits and no Git remote configured. The site currently serves exactly two routes (`/` and the branded 404) plus static assets.

Important environmental note: a sandbox reset occurred before this audit. Previously present but untracked ERP-related files (api routes, pinehills/erp components, login/setup/signup pages) are no longer in the working tree. The deployed production site matches the current repository contents, so nothing was lost from production. The preserve-list below is therefore the portfolio itself.

## 2. Framework and dependencies

- next ^16.1.1, react ^19, typescript ^5, App Router, `output: "standalone"`.
- Styling: Tailwind CSS 4 (CSS-first `@theme` tokens in globals.css), tw-animate-css.
- Animation: gsap ^3.15.1, lenis ^1.3.27, framer-motion ^12.23.2 (framer-motion appears unused by whiz components; confirm before removal in Stage 01).
- Data/infra remnants of the old ERP scaffold still in package.json but unused by the portfolio: prisma/@prisma/client (4 models in schema), next-auth, z-ai-web-dev-sdk, embedded-postgres, recharts, mdxeditor, pdf-lib and others. Not breaking anything; candidates for dependency diet in Stage 05.
- Build script: `prisma generate && next build && cp -r .next/static .next/standalone/.next/ && cp -r public .next/standalone/`. Verified working on Vercel (last production build 32s).

## 3. Routes

| Route | Type | Status |
|---|---|---|
| `/` | WHIZ portfolio (client component `Portfolio`) | Live, healthy, console clean |
| `/_not-found` | Branded 404 with SVG signature | Live, art-directed |
| sitemap.xml | Missing | HTTP 404 on production |
| robots.txt | Static file | Present, allows all |

There are no API routes, no middleware, no auth surfaces in the current tree.

## 4. Components (src/components/whiz, 2458 lines total)

preloader, nav, hero, marquee, interlude, universe-river (413 lines, the pinned river showcase), dossier (294 lines, project detail overlay), archive, command-palette (cmdk-powered index), about, contact, footer, signature (SVG draw-on), starfield (canvas), mw-paths.ts (hand-authored SVG path data for the MW monogram mask/fill).

Accessibility signals present: aria-labels across nav/hero/archive/dossier/command-palette, keyboard handlers on project frames (Enter/Space), reduced-motion gating for Lenis and preloader.

## 5. Project data registry (src/data/projects.ts)

- 30 records. Categories: platform 12, client 7, lab 11. Status: live 26, unavailable 4.
- Slugs verified present: whitebull, phine-erp, pinehills-cms-2026, pinehills-cms, pine-ledger, minesheet, amnm-app, amnm, pinehills, pinehills-signature, pinehills-nursing, pinehills-entry-test, orsonero-coffee, 1nation, one-nation-pk, pinehills-official, ghani-brand, fitness-arena, horizon-smile, tobalanyc, morah-jordana, pinehills-statcom, chiwara, bikovs, kuze, celteka, 1oz-coffee, my-project, project-7d5dg, workspace.
- Each record: title, url, category, status, year, tagline, description[], features[], tech[], role, shots{desktop,mobile,gif}, featured, layout, accent.
- Orsonero Coffee is included as required.

## 6. Media assets (public/shots, 79 files, ~40 MB)

- 53 desktop/mobile screenshots as .webp (captured with real browser automation at the mandated 7-second settle time in an earlier stage; filenames d-*.webp, m-*.webp).
- 26 motion previews: 26 .webm videos plus flow-*.gif companions; the river plays webm on hover with gif fallback.
- Registry stores `.jpg` filenames; every consumer rewrites `.jpg` to `.webp` at render time (universe-river.tsx:89, dossier.tsx:223/256, archive.tsx:84). This works today (verified HTTP 200 on webp, 404 on the literal jpg) but is fragile. Stage 04 will normalize the registry to real paths.

## 7. Fonts

Loaded via next/font/google in layout.tsx: Cormorant Garamond (display, 4 weights + italics), Manrope (body, variable), IBM Plex Mono (technical, 2 weights), Pinyon Script (script, used decoratively in about, interlude, footer, contact, universe-river).

Conflict with the brief: maximum three families, and the signature must be custom artwork rather than a script font. Pinyon Script must be retired and replaced by the expanded custom MW SVG monogram in Stage 01. Display font migrates from Cormorant to Instrument Serif per the mandated system (Cormorant already partially overlaps the editorial voice; Instrument Serif is the brief's explicit choice).

## 8. Design tokens (globals.css @theme)

Current: ink #0e0c0b, ink-2 #141110, ink-3 #1c1815, line #2a2420, paper #f4ede1, paper-2/3, rose #c9aaa8, rose-deep, wine #542e36, wine-2, muted #8e8880, muted-2, gold #b39664.

Deviations from the mandated brand palette: obsidian should be #171614, ivory #F3EFE6, burgundy #542C35, warm stone #A89783 (missing entirely), dusty rose #B98F91, ash #77746E. Gold accent is not part of the mandated palette. Stage 01 re-tokens centrally; components must never redefine brand colours locally.

## 9. Metadata and SEO

layout.tsx: metadataBase set to production URL; title, description, keywords, authors, openGraph with 1200x630 /brand/og.png, twitter card, robots index/follow. viewport themeColor #0e0c0b.

Gaps: no per-route metadata (single page today), no sitemap.ts (404), no canonical per route, favicon set is generic (icon.png/svg, apple-icon.png) and not derived from the MW monogram. JSON-LD WebSite block present in portfolio.tsx via a static string (safe).

## 10. Deployment configuration

- vercel.json: framework nextjs; security headers applied globally (X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin, Permissions-Policy, HSTS 2y preload); no-store for /api/*; immutable cache for /brand/*.
- Production verified: headers present, no x-powered-by on the Vercel response, HTML ~702 KB first load document (compressed), x-vercel-cache HIT.
- .env is present locally and git-ignored (.env* in .gitignore); no secrets were read or printed during this audit.

## 11. Git state

Branch main, 49 commits, clean tree, no remote. History messages are task-scoped. No force-push risk exists locally; a remote must be created before any push (user authorization required; repository must be private).

## 12. Environment variable references

- `process.env` referenced only in build/tooling contexts; the portfolio itself uses no server env vars.
- `.z-ai-config` exists at repo root (contents deliberately not printed) and is referenced by next.config `outputFileTracingIncludes` for an API route that no longer exists; dead configuration, harmless, remove in Stage 05.

## 13. Performance observations

- Six woff2 files preloaded (display swap), hero images preloaded with correct imagesizes; river images lazy below the fold (first three eager).
- Heavy client payload: gsap, lenis, cmdk, canvas starfield all ship in one page bundle; total HTML document 702 KB uncompressed. Core Web Vitals not yet measured; Stage 05 will measure LCP/INP/CLS with production builds.
- framer-motion in dependencies but no import found in whiz components; likely removable.

## 14. Preserve-list (must survive the redesign)

1. All 30 registry records with truthful statuses and URLs (Orsonero Coffee included).
2. All 79 media files (screenshots, webm, gif). Never regenerate or fabricate.
3. The mw-paths.ts signature concept, to be evolved into the final monogram (not deleted).
4. Lenis + GSAP smooth-scroll wiring and reduced-motion fallbacks.
5. vercel.json security headers and the standalone build pipeline.
6. Git history; no history rewrites, no remote changes without authorization.
7. Production availability of muhammadwhiz.vercel.app at all times.

## 15. Problems by severity

HIGH:
1. No Content-Security-Policy anywhere (only frame/nonce/MIME headers exist). See SECURITY-AUDIT-INITIAL.md.
2. Pinyon Script used as the de-facto signature voice; violates the brief's identity rule and the 3-font maximum.
3. No sitemap.xml; production SEO incomplete for a content-driven archive.
4. No error.tsx / global-error.tsx; framework default grey screens on render failures.

MEDIUM:
5. Single-page architecture cannot satisfy the mandated multi-page brief (about/work/ventures/thinking/humanity/contact/privacy/terms plus per-project case studies).
6. Token values drift from the mandated brand hex codes; gold accent exists outside the palette.
7. Favicon/app icons are not derived from the MW monogram.
8. Registry shot paths stored as .jpg and patched to .webp at runtime; fragile data contract.
9. Framer-motion dependency unused; dependency bloat contradicts "no unnecessary packages".

LOW:
10. `access-control-allow-origin: *` appears on the production HTML response (Vercel/Next behaviour to investigate in Stage 05).
11. x-powered-by exposed on dev responses only (Vercel strips it in production); set poweredByHeader:false regardless.
12. Theme colour and 404 copy reference the old ink value; trivial re-token fallout.

All findings above are static-review findings. Nothing here claims a penetration test, and no intrusive testing was performed against any third-party system.
