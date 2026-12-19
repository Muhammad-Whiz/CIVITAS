# WHIZ · TYPOGRAPHY SYSTEM

Three families. Self-hosted WOFF2 (OFL licensed), served via next/font/local with metric fallbacks. The MW signature is custom SVG artwork and is never a fourth font.

## Families

| Role | Family | Files | Variable |
|---|---|---|---|
| Display / headlines | Instrument Serif 400 (+italic) | `src/fonts/instrument-serif-400-{normal,italic}.woff2` | `--font-instrument` |
| Body / navigation / UI | Manrope variable 200-800 | `src/fonts/manrope-200-800-normal.woff2` | `--font-manrope` |
| Technical / metadata | IBM Plex Mono 400/500 | `src/fonts/ibm-plex-mono-400-normal.woff2`, `ibm-plex-mono-500-normal.woff2` | `--font-plex-mono` |

Removed in Stage 01: Cormorant Garamond (replaced by Instrument Serif), Pinyon Script (replaced by the custom MW monogram and Instrument Serif italic emphasis).

## Scale (fluid, clamp-based)

| Class | Value | Use |
|---|---|---|
| `.display-hero` | `clamp(3.4rem, 12.5vw, 11.5rem)` / 0.9 | One per page, hero only |
| `.display-section` | `clamp(2.6rem, 7.2vw, 6.5rem)` / 0.98 | Page titles, major statements |
| `.display-slide` | `clamp(1.9rem, 3.2vw, 3.4rem)` / 1.02 | Slide heads, sub-statements |
| `.lede` | `clamp(1.05rem, 1.4vw, 1.25rem)` / 1.65 | Opening paragraphs |
| `.body-copy` | `clamp(0.95rem, 1.1vw, 1.0625rem)` / 1.7 | Long-form reading |
| `.label` | 0.6875rem mono / 0.22em caps | Section labels, metadata |
| `.label-sm` | 0.625rem mono / 0.18em caps | Small technical labels |

## Rules

1. Never thin weights for essential text; Manrope 400 minimum for body, 500 for labels.
2. Body measure capped at 42rem (`.prose-measure` / `max-w-prose`) for a 60 to 75 character line.
3. Letter-spacing stays restrained; uppercase is for labels only, never paragraphs.
4. Fallbacks: Georgia/Times for serif, system-ui for sans, ui-monospace for mono; layout must survive all three.
5. Readability verified down to 360px viewports; display-hero bottoms out at 3.4rem.
6. Italics: Instrument Serif italic carries all editorial emphasis (formerly the script font's job).
