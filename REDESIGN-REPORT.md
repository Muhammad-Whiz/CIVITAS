# MUHAMMADWHIZ · REDESIGN REPORT

Complete record of the V3 redesign. Execution window: 2026-11-10 (Stages 00-05, gated by user approval at Stage 00).

## 1. What was built

A multi-page editorial identity for MuhammadWhiz: Apple's storytelling discipline, luxury-house art direction and Palantir-grade technology positioning, expressed in an original system (no copied layouts, assets or wording).

**Routes (all live in production):** / · /about · /work · /work/[slug] ×30 · /ventures · /ventures/[slug] ×7 · /thinking · /thinking/[slug] · /humanity · /contact · /privacy · /terms · /styleguide (noindex) · sitemap.xml · robots.txt · branded 404 · error boundary · global-error boundary.

**Identity system:** mandated palette (obsidian #171614, ivory #F3EFE6, burgundy #542C35, warm stone #A89783, dusty rose #B98F91, ash #77746E) as central tokens; 60/30/10 discipline; gold removed. Three self-hosted families: Instrument Serif (display), Manrope (body), IBM Plex Mono (technical). Pinyon Script and Cormorant retired.

**The marks:** the flowing parametric MW signature (retained, re-tokened) plus a NEW compact monogram: one continuous intertwined M+W gesture with blackletter pen weights and diamond nodes; favicon set (svg + 256 png + 180 apple) derived from it.

**Homepage:** hero (signature, wordmark, honest proof line, three CTAs) → marquee → practice interlude (ivory) → project river (30 real slides with hover video) → searchable archive → author + ledger → capabilities index (ivory, new) → ventures + Humanity OS (new, states honest) → contact → shared footer.

**Archive:** search, category/status filters with data-derived counts, URL-param deep links, featured treatment, honest unavailable states, 30 case studies each with overview/problem/purpose/role/technologies/decisions/features/gallery/challenges/status/live-link/prev-next/JSON-LD.

**Security:** CSP report-only deployed; HSTS/XFO/nosniff/referrer/permissions verified in production; poweredByHeader disabled; contact endpoint validated server-side (zod), rate-limited, size-capped, honeypotted; 18 unused packages removed; secrets verified absent from repo and bundles.

## 2. Files created (high level)

- Config: src/config/{site,routes,metadata}.ts
- Data: src/data/{registry,ventures,articles}.ts (registry extends the existing 30-record projects.ts with visibility gating)
- Security/validation: src/lib/security/{url,rate-limit}.ts, src/lib/validation/contact.ts
- Layout: src/components/layout/{site-header,site-footer,back-to-top}.tsx
- Kit primitives: src/components/kit.tsx
- Homepage sections: src/components/whiz/{capabilities,ventures-humanity}.tsx
- Monogram: src/components/whiz/monogram.tsx + src/app/icon.{svg,png}, apple-icon.png
- Fonts: src/fonts/*.woff2 (5 files, OFL)
- Routes: src/app/{about,humanity,privacy,terms,ventures,ventures/[slug],thinking,thinking/[slug],contact,contact/contact-form,api/contact,work,work/work-archive,work/[slug],styleguide,error,global-error,sitemap,robots}
- Docs: DESIGN-RESEARCH.md, REPOSITORY-AUDIT.md, SECURITY-AUDIT-INITIAL.md, ROUTE-ARCHITECTURE.md, IMPLEMENTATION-PLAN.md, DESIGN-SYSTEM.md, COLOUR-SYSTEM.md, TYPOGRAPHY-SYSTEM.md, MW-SIGNATURE.md, ROUTE-MAP.md, PROJECT-DATA-SCHEMA.md, NAVIGATION-REPORT.md, HOMEPAGE-IMPLEMENTATION-REPORT.md, PROJECT-ARCHIVE-REPORT.md, SECURITY-AUDIT-FINAL.md, PERFORMANCE-REPORT.md, ACCESSIBILITY-REPORT.md, SEO-REPORT.md, FINAL-TEST-REPORT.md, REDESIGN-REPORT.md

## 3. Files modified

globals.css (token system), layout.tsx (fonts/metadata), next.config.ts (poweredByHeader, dead config removed), vercel.json (CSP report-only), package.json (diet + build script), projects.ts (path contract + em-dash pass), portfolio.tsx (orchestration), hero/universe-river/dossier/archive/contact/about/footer/nav/interlude/marquee/preloader/command-palette (token + copy passes), not-found.tsx (re-tokened), public/robots.txt (removed; superseded by robots.ts).

## 4. Dependencies

Added: none. Removed: 18 (listed in SECURITY-AUDIT-FINAL.md). gsap, lenis, cmdk, zod retained and used.

## 5. Git

Branch main, linear history, commits per stage: 820db58 (S00) → fad6ee0 (S01) → 60882cc (S02) → 745e961 (S03) → hardening commits → 1d48a62 (S05). Remote: github.com/Muhammad-Whiz/muhammadwhiz (PRIVATE, verified). No force-pushes; history preserved.

## 6. Deployment

Vercel production alias muhammadwhiz.vercel.app, deployment muhammadwhiz-crdnipi1z (build passed, all routes verified live: 200s across the matrix, genuine 404s, CSP + HSTS headers present).

## 7. Outstanding (honest)

1. CSP: report-only until observed clean; then enforce.
2. Contact form delivery: endpoint validates and accepts; email delivery deferred (no provider credentials exist; must be added via Vercel env vars).
3. Field Core Web Vitals: require live traffic (Vercel Speed Insights recommended).
4. Lighthouse/axe automated passes: manual audit complete; automated scoring pending.
5. /thinking has no published articles yet (three honest drafts seeded; index shows a designed drafting state).
6. /styleguide is noindexed and should be removed or gated when the design system is considered frozen.
