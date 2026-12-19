# MUHAMMADWHIZ · NAVIGATION REPORT

Stage 02 deliverable.

## Model

- `src/config/site.ts` — `primaryNav` (About, Work, Ventures, Thinking, Humanity, Contact with index numerals and descriptions) and `footerNav` (explore / archive / legal). Single source; header, footer, menu and sitemap derive from it.
- `src/config/routes.ts` — canonical path builders; no route strings are hardcoded in pages.

## Components

- `SiteHeader` (`src/components/layout/site-header.tsx`, client): fixed, blurred on scroll, MW monogram brand link, desktop route links with `aria-current` active states (rose), ⌘K palette hook (homepage only), live Karachi clock, MENU button opening a full overlay index (route descriptions, archive count, correspondence, drawn signature). Esc closes, focus moves to first link on open and returns to the toggle on close, `inert` when closed, closes on route change.
- `SiteFooter` (server) + `BackToTop` (client island): brand statement, monogram, signature, full nav (explore / archive with category deep links / legal), correspondence, copyright with honest tagline, back-to-top.
- `Breadcrumbs` (kit): Home / Work / Title and Home / Ventures / Title trails on nested pages.

## Verified behaviour

1. Every navigation item resolves to a real route (200) — no dead links, no href="#".
2. Active route indicator: `aria-current="page"` + rose colour; verified on /work and /about.
3. Mobile: overlay menu carries the full route map with descriptions; touch targets ≥44px (chip padding).
4. Keyboard: header links tabbable in DOM order; overlay focus-managed (first-link focus, Esc, return focus); footer links tabbable; back-to-top is a real button.
5. External links: exclusively through `ExternalLink` (noopener noreferrer nofollow + visible ↗ + sr-only notice) or guarded data URLs.
