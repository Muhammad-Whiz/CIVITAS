# MUHAMMADWHIZ · IMPLEMENTATION PLAN

Stage 00 deliverable. Sequence, scope and risk control for the full redesign, mapped to the 210-item master todo list and the user's Stage 01-05 briefs. Each stage ends at an explicit approval gate; nothing deploys to production without separate authorization.

## Guiding constraints (from the permanent rules)

- Redesign in place; framework (Next.js 16 App Router) stays.
- Never delete working functionality; evolve whiz components instead of discarding.
- No invented content, statistics, testimonials or fake projects. No em dashes in copy.
- Centralized tokens only; no random colours; gold retired; mandated hex values adopted verbatim.
- Native cursor only; reduced-motion respected; no unnecessary packages.
- Small reversible commits; no force-push; no remote changes without authorization; repo stays private when pushed.

## Stage 01: Design system and visual identity (todos 49-82)

Goal: permanent design language, nothing else rebuilt.

1. Tokens: re-skin globals.css to mandated palette (obsidian #171614, ivory #F3EFE6, burgundy #542C35, warm stone #A89783, dusty rose #B98F91, ash #77746E) plus semantic tokens (surfaces, text tiers, borders, focus, status); light/dark mappings; split styles/tokens.css + typography.css; WCAG 2.2 AA contrast pass on all critical pairings (ash-on-ivory and rose-on-obsidian are the risky pairs; adjust lightness, keep hue).
2. Type: self-host WOFF2 for Instrument Serif, Manrope, IBM Plex Mono (OFL licensed); drop Pinyon Script and Cormorant; fluid clamp() scale; roles for hero, page title, section, body, label, mono metadata, buttons, nav.
3. MW monogram: evolve mw-paths.ts into the final intertwined M+W calligraphic SVG (blackletter influence, monochrome-safe, favicon-capable), with draw-on animation and favicon/app-icon derivation.
4. Component foundations: header, desktop nav, mobile nav, footer, buttons, text links, section labels, project media/meta, page intro, dividers, breadcrumbs. All consume tokens only.
5. Docs: DESIGN-SYSTEM.md, COLOUR-SYSTEM.md, TYPOGRAPHY-SYSTEM.md, MW-SIGNATURE.md.
6. Internal review surface: temporary noindex styleguide route rendering the components; desktop + mobile screenshots for approval.

Exit gate: user approves type, signature, colours, components.

## Stage 02: Multi-page architecture and navigation (todos 83-114)

Goal: every route real, data-driven, safely publishable.

1. src/config/* (site, navigation, routes, metadata) and lib/security/url validation.
2. Registry extension: visibility, publication gate helper; ventures and articles collections with state labels.
3. Routes: /about, /work, /work/[slug], /ventures(+slug), /thinking(+slug), /humanity, /contact (validated form skeleton), /privacy, /terms, sitemap.ts, robots.ts, upgraded 404, error.tsx, global-error.tsx.
4. Navigation: active states, breadcrumbs, mobile menu, focus management.
5. Reports: ROUTE-MAP.md, PROJECT-DATA-SCHEMA.md, NAVIGATION-REPORT.md; route-by-route testing incl. direct access, refresh, back/forward, unknown slugs 404.

Exit gate: user approves routes and navigation.

## Stage 03: Homepage editorial experience (todos 115-148)

Goal: rebuild `/` as eight distinct art-directed sections using the approved system.

1. Section order: hero, identity, selected work, capabilities, ventures, humanity, contact/closing, footer; alternating ivory/obsidian chapters, burgundy as controlled accent (60/30/10).
2. Hero: MW signature draw, wordmark, original headline (no clichés), two links, right-aligned quiet feature list rhythm (Vercel lesson) with one honest proof line (verified deployment count).
3. Selected work: asymmetric compositions per featured project, real screenshots, status/category/meta labels, internal case-study + external live links.
4. Motion: typography reveals, scroll storytelling, image masking; restrained, reduced-motion safe.
5. Copy pass: human, specific, zero em dashes, zero invented facts.
6. Testing at 1440/1280/1024/768/390/360; overflow, contrast, console, hydration; ERP-free repo so regression scope is the portfolio itself; HOMEPAGE-IMPLEMENTATION-REPORT.md.

Exit gate: user approves homepage.

## Stage 04: Archive and case-study engineering (todos 149-180)

Goal: /work as premium data-driven archive; every project gets its page.

1. Search (debounced, accessible), category + status filters with counts, featured treatment, empty/no-result states.
2. URL liveness re-verification of all 30 records; statuses updated honestly; unavailable projects labelled truthfully with real screenshots only.
3. Case study template: intro, hero shot, overview, problem, purpose, audience, role, technologies, engineering decisions, features, gallery, challenges, status, live link, prev/next; honest content from registry only.
4. Link safety: https allowlist, noopener noreferrer, external indicators; registry path normalization (.jpg/.webp contract fixed).
5. Publication guard verified: drafts/private never in pages, sitemap or search. PROJECT-ARCHIVE-REPORT.md.

Exit gate: user approves archive and case studies.

## Stage 05: Security, performance, production verification (todos 181-210)

Goal: evidence-based hardening and verification.

1. Security: CSP report-only then enforce; header verification; cookie audit (n/a today); contact form hardening verified (validation, rate limit, honeypot, size limit); secret scan; dependency diet + audit triage; tsc + eslint clean.
2. Performance: production-build measurement of LCP/INP/CLS on / and /work; image/font/js optimization until targets are met or honestly documented; targets: LCP <= 2.5s, INP <= 200ms, CLS <= 0.1.
3. Accessibility: keyboard pass, focus visibility, heading structure, contrast re-check, alt/labels, landmarks, reduced-motion re-test (WCAG 2.2 AA target).
4. SEO: titles/descriptions/canonicals/OG per route; sitemap/robots production check; draft exclusion proof.
5. Full regression: every route, link, filter, state, breakpoint; console/hydration clean.
6. Final deliverables: SECURITY-AUDIT-FINAL.md, PERFORMANCE-REPORT.md, ACCESSIBILITY-REPORT.md, SEO-REPORT.md, FINAL-TEST-REPORT.md, REDESIGN-REPORT.md; git diff summary and deployment-readiness assessment.

Exit gate: user authorizes deployment; only then production release.

## Risk register

| Risk | Control |
|---|---|
| Production breakage mid-redesign | Additive routes; `/` rebuilt last; deploy only at approved milestones |
| Sandbox resets losing work | Commit after each completed todo cluster; keep repo the source of truth |
| Font swap shifts layouts | Fluid scale with fixed fallback metrics; visual QA per breakpoint |
| Contrast failures with new palette | Token-level contrast table before components adopt them |
| Scope creep into ERP remnants | Out of scope; repo is portfolio-only by verified audit |
| Git accidents | No force-push, no remote edits; ask before creating any remote |

## Verification discipline

Every stage: browser-verified screenshots at stated widths, console clean, links checked, lint clean, and a written stage report. "Done" means verified in a real browser, not compiled.
