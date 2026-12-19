# WHIZ · DESIGN SYSTEM

Master reference. Sub-documents: COLOUR-SYSTEM.md, TYPOGRAPHY-SYSTEM.md, MW-SIGNATURE.md. Foundation implemented in `src/app/globals.css` (@theme tokens) and `src/components/kit.tsx`.

## Identity

Primary brand: MUHAMMADWHIZ. Signature: WHIZ. Monogram: MW (custom SVG only).
Character: intelligent, elegant, independent, ambitious, technical, human, refined, timeless.

## Layout tokens

| Token | Value | Use |
|---|---|---|
| `--container-prose` | 42rem | Long-form measure |
| `--container-standard` | 72rem | Standard page column |
| `--container-wide` | 88rem | Editorial wide column |
| `--spacing-section` | `clamp(5rem, 12vh, 9rem)` | Vertical rhythm between chapters |
| Spacing base | Tailwind 4pt-derived scale | 8pt rhythm for major blocks |

## Surfaces and chapters

Pages alternate between dark chapters (obsidian, default) and light chapters (ivory, `data-theme="light"`). Rules:

1. A chapter is one full-bleed composition; never mix surface tokens inside a component.
2. Hairlines: `--color-line` on dark, `--color-line-2` on light.
3. Media frames sit on `--color-ink-3` with a 1px `--color-line` border and corner ticks on hover.

## Radius and edges

Editorial sharpness: radius 0 for frames and rules, `999px` only for pill buttons and status dots, 2px on focus outlines.

## Motion

| Token | Value | Use |
|---|---|---|
| `--ease-out-expo` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entrances, wipes |
| `--ease-in-out-soft` | `cubic-bezier(0.65, 0.05, 0.36, 1)` | Signature draw |

Primitives: `.reveal-line` (masked type reveal), `.fade-up`, `.clip-wipe` (image mask), `.mw-draw` (signature). Everything honours `prefers-reduced-motion` by landing instantly. No custom cursor, no pointless loops, motion explains or reveals.

## Component kit (kit.tsx)

- `SectionLabel` — mono index + hairline + label (the editorial numbering device)
- `PageIntro` — kicker, display title, lede
- `StatusToken` — live / experimental / development / archived / unavailable
- `Breadcrumbs` — nested-page trail with current-page marker
- `Rule` — hairline divider (tone-aware)
- `ExternalLink` — mandatory `noopener noreferrer nofollow` + visible ↗ marker + sr-only tab notice

Existing whiz components (nav, hero, river, archive, footer, command palette) are progressively re-tokened onto this system in Stages 02-03.

## Focus and interaction

- `:focus-visible` outline 1.5px rose, offset 3px, always visible.
- Native cursor everywhere. Keyboard operability is a launch requirement, verified per page.
- Buttons: `.btn-pill` (+ `.btn-shine` on light CTA moments); links: `.link-underline` with left-origin wipe.
