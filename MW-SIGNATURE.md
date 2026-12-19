# WHIZ · MW SIGNATURE

The brand mark is custom SVG artwork. No font renders it. Two forms, one identity.

## 1. The Signature (large, drawn)

`src/components/whiz/signature.tsx` + `src/components/whiz/mw-paths.ts`.

- Parametric calligraphy: Catmull-Rom centerlines expanded into variable-width pen outlines. Thick baseline pressure, hairline lifts, one continuous gesture with entry and exit swashes.
- Rendered with a mask: invisible stroke centerlines animate `stroke-dashoffset` inside the mask, so the filled calligraphy draws itself like a pen signing.
- Colour: `currentColor`. Sits on obsidian in ivory, on ivory in obsidian.
- Accessibility: `role="img"` + aria-label; `prefers-reduced-motion` renders the completed signature with no animation.

## 2. The Monogram (compact mark)

`src/components/whiz/monogram.tsx` (paths exported as `MONOGRAM_PATHS`).

- Construction: one continuous intertwined gesture, seven strokes. The M shares its final downstroke with the W, so both letters are literally one line: the crown apex at the join is the mark's signature moment.
- Pen logic: blackletter-influenced weight distribution, thick at the baseline (half-width 6.8 units), needle points at the crowns (1.5 units), subtle quadratic bows so no stroke is mechanically straight.
- Diamond nodes at the three baseline junctions and two crowns: the calligraphic pen rests. They give the mark its rhythm and make it recognizable at 16px.
- ViewBox `0 0 144 96`, `currentColor`, readable on any surface.

## 3. Derived assets

| Asset | Source |
|---|---|
| `src/app/icon.svg` | Monogram, ivory on obsidian, 18px-radius tile |
| `src/app/icon.png` (256) | Rasterized via sharp |
| `src/app/apple-icon.png` (180) | Rasterized via sharp |

## 4. Usage rules

1. Never retype MW in any font and call it the monogram.
2. Never outline, gradient, shadow or recolour beyond `currentColor` tokens.
3. Minimum sizes: monogram 16px height, signature 120px width.
4. Clear space: half the mark's height on all sides.
5. The signature draws once per visit, on view; it never loops.
