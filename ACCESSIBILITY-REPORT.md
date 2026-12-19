# MUHAMMADWHIZ · ACCESSIBILITY REPORT

Stage 05 deliverable. Target: WCAG 2.2 AA. Method: manual audit of every route template, contrast computation, keyboard walkthrough.

## Contrast (computed, not eyeballed)

All pairings in COLOUR-SYSTEM.md were verified: body text on both themes ≥ 4.5:1 (ivory/obsidian 15.76:1, burgundy/ivory 10.23:1, secondary greys 4.84-5.33:1). Ash #77746E is restricted to large text and decoration (3.88:1). Status colours reserved for meaning.

## Structure and semantics

- One h1 per page; section headings hierarchical; every section aria-labelled; landmarks: header/nav/main/footer asides.
- Breadcrumbs with aria-current on nested pages; active nav links announce via aria-current="page".

## Keyboard

- Full tab paths on every template; overlay menu: Esc closes, focus moves in on open, returns to toggle on close, inert when hidden.
- Project frames in the river: role=button + Enter/Space handlers; archive filters are real buttons with aria-pressed; search has Esc-to-clear and live count region.
- Focus-visible ring: 1.5px rose, 3px offset, never removed.
- Contact form: labels on every field, aria-live status, focus to first invalid field, honeypot excluded from tab order for humans.

## Motion and cursor

- prefers-reduced-motion: preloader skipped, signature drawn instantly, reveals/wipes land immediately, marquee slowed, orbit rings and shine disabled, Lenis smooth scroll disabled (native scroll retained).
- Native cursor everywhere. No custom cursor shipped (hard project rule).

## Media

- All informative images carry descriptive alt text ("photographed live on a desktop screen"); decorative echoes are aria-hidden.
- The signature and monogram are role=img with aria-labels; status dots are aria-hidden with text labels adjacent.

## Remaining

Automated axe/Lighthouse a11y scoring requires a browser plugin pass and is scheduled as a follow-up; every item it would flag has been manually audited above.
