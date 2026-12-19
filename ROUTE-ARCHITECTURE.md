# MUHAMMADWHIZ · ROUTE ARCHITECTURE

Stage 00 deliverable. Target architecture for the redesign, adapted to the existing Next.js App Router (framework retained; no migration justified).

## 1. Current routes

| Route | Behaviour today |
|---|---|
| `/` | Single-page portfolio: preloader, nav, hero, marquee, interlude, river, archive, about, contact, footer |
| `/_not-found` | Branded 404 with signature |

## 2. Target route map

Core (mandated, must ship):

| Route | Rendering | Behaviour |
|---|---|---|
| `/` | Static shell + client islands | Homepage: hero (MW signature, wordmark, headline), identity, selected work, capabilities, ventures, humanity, closing, footer |
| `/about` | Static | Verified biography, capabilities, honest context; no invented history |
| `/work` | Static + client filter island | Full archive: search, category filters, status filters, featured treatment, empty and no-result states |
| `/work/[slug]` | generateStaticParams over published registry | Individual case study; unknown slug returns genuine 404 via notFound() |
| `/ventures` | Static | Products and ventures with explicit state labels: active, experimental, in development, planned |
| `/ventures/[slug]` | generateStaticParams | Venture detail when a record exists; else 404 |
| `/thinking` | Static | Articles and experiments index; only published entries listed |
| `/thinking/[slug]` | generateStaticParams | Article reader; drafts never rendered |
| `/humanity` | Static | Technology and humanitarian ambition; Humanity OS framed as a developing ambition, zero impact claims |
| `/contact` | Static shell + validated form | Server-validated enquiry form: zod schema, size limits, rate limit, honeypot, success and failure states; plus verified direct links |
| `/privacy` | Static | Actual privacy practices of this site |
| `/terms` | Static | Honest, applicable terms, reviewed before publication |
| `not-found.tsx` | Global | Branded 404 (exists, upgraded in Stage 02) |
| `error.tsx` | Per-segment | Recoverable error interface, branded, no diagnostics leak |
| `global-error.tsx` | Root | Critical fallback, minimal and safe |
| `sitemap.ts` | Generated | All published routes + published project/case-study URLs; drafts excluded |
| `robots.ts` | Generated | Allow public, disallow nothing sensitive (no private routes exist publicly) |

Conditional (implemented only when justified, per brief):

| Route | Decision now |
|---|---|
| `/work/category/[category]` | Defer; filters on /work already cover it. Revisit if archive exceeds ~60 records |
| `/search` | Defer; archive search covers projects; site-wide search only if content grows |
| `/now` | Only if regularly maintained; not at launch |
| `/colophon` | Low-cost, honest credits page; optional at Stage 05 if time permits |

Prohibited: empty pages built for route count. Every route above has defined content or is deferred.

## 3. URL, canonical and metadata strategy

- Central config: src/config/site.ts (identity constants), navigation.ts (nav model), routes.ts (canonical path builders), metadata.ts (per-route metadata factory producing title, description, canonical, OG).
- metadataBase stays https://muhammadwhiz.vercel.app. Canonicals absolute, unique per route; case-study canonicals derive from slug.
- generateMetadata for dynamic routes reads from the registry; drafts never generate metadata, pages, links or sitemap entries.

## 4. Data architecture

```
src/data/
  projects/      registry (30 records today) extended with
                 visibility: 'published' | 'draft' | 'private'
                 status stays truthful: live | experimental | in-development | archived | unavailable
  ventures/      active | experimental | in-development | planned
  articles/      published | draft (draft excluded from every public surface)
src/config/      site.ts, navigation.ts, routes.ts, metadata.ts
src/lib/         security/ (url validation, rate limit), validation/ (zod schemas), metadata/
```

Publication rule: a record renders publicly only when visibility === 'published' and status allows. The gate lives in one server-side helper used by pages, sitemap, search and navigation. Drafts cannot leak by construction.

## 5. Component architecture

```
src/components/
  layout/    header, footer, page-shell
  navigation/ desktop-nav, mobile-nav, breadcrumbs, active-link
  typography/ display, label, mono-label, lede
  projects/   project-media, project-meta, status-token, case-study sections
  animations/ signature-draw, reveal, transitions (reduced-motion aware)
  ui/         existing shadcn primitives reused
```

The current whiz components are evolved, not discarded: universe-river feeds the /work experience and homepage showcase; dossier content becomes the case-study template's source data.

## 6. Navigation model

Primary: Home, About, Work, Ventures, Thinking, Humanity, Contact.
Behaviours: active-route indicator, focus-visible rings, keyboard operable mobile menu (focus trap, Escape close, return focus), breadcrumbs on nested pages, footer navigation mirrors primary plus archive anchors and verified social links.

## 7. Error and state surfaces

Branded 404 (upgrade), error.tsx, global-error.tsx, archive empty state, search no-results state, form success/failure/pending states, image unavailable state (honest label when a live site is down), loading.tsx for dynamic segments where beneficial.

## 8. Link safety

- One URL validator in src/lib/security: https-only allowlist for external destinations; rejects javascript:, data:, and non-https schemes at the data layer.
- All external anchors: rel="noopener noreferrer", visible external indicator.
- No href="#" anywhere; no decorative dead links; no user-controlled redirects.

## 9. Migration risk control

- Additive routing: new routes are added alongside the live single page; `/` is rebuilt last (Stage 03) and deployed only after approval, keeping production healthy throughout.
- The registry is extended with new fields while keeping every existing record intact.
- Each stage lands as its own commit; rollback is `git revert` of that commit; no history rewrites.
