# WHIZ · COLOUR SYSTEM

Permanent brand asset. Components never redefine these values locally. Mandated palette adopted verbatim; every pairing below was computed (WCAG relative luminance) and verified on 2026-11-10.

## Core tokens

| Token | Hex | Role |
|---|---|---|
| `--color-ink` | `#171614` | Obsidian. Primary dark background (30% share) |
| `--color-ink-2` | `#1d1a17` | Raised dark surface (dossier, cards) |
| `--color-ink-3` | `#26221e` | Highest dark surface (media frames) |
| `--color-paper` | `#F3EFE6` | Signature ivory. Primary light background (60% share) |
| `--color-paper-2` | `#eae4d6` | Ivory step 2 |
| `--color-paper-3` | `#dfd7c4` | Ivory step 3 |
| `--color-wine` | `#542C35` | Heritage burgundy. THE signature accent (10% share) |
| `--color-wine-2` | `#6b3a45` | Burgundy hover/step |
| `--color-rose` | `#B98F91` | Dusty rose. Occasional editorial accent only |
| `--color-rose-deep` | `#a1777b` | Rose hover/step |
| `--color-stone` | `#A89783` | Warm stone. Subtle surfaces, dividers, tertiary accents |
| `--color-muted` | `#77746E` | Ash. Decorative/large text only (see ratios) |
| `--color-muted-2` | `#8f8b84` | Secondary text on obsidian |
| `--color-ash-2` | `#6b6862` | Secondary text on ivory |
| `--color-line` | `#2e2925` | Hairline on obsidian |
| `--color-line-2` | `#d9d2c2` | Hairline on ivory |

## Verified contrast ratios

| Pairing | Ratio | Verdict |
|---|---|---|
| Ivory text on obsidian | 15.76:1 | AAA body |
| Obsidian text on ivory | 15.76:1 | AAA body |
| Burgundy text on ivory | 10.23:1 | AAA body |
| Ivory text on burgundy | 10.23:1 | AAA body (burgundy chapters) |
| Dusty rose text on obsidian | 6.37:1 | AA+ body, safe |
| Warm stone on obsidian | 6.39:1 | AA+ body, safe |
| Ash `#77746E` on obsidian | 3.88:1 | Large text (>=24px or 19px bold) and decorative only. Never body |
| Ash-2 `#6b6862` on ivory | 4.84:1 | AA secondary body on light |
| Muted-2 `#8f8b84` on obsidian | 5.33:1 | AA secondary body on dark |
| Status live `#7da87b` on obsidian | 6.68:1 | AA labels |

## Usage rules

1. Ivory and obsidian dominate. 60/30/10: ivory 60, obsidian 30, burgundy 10, measured per page chapter.
2. Burgundy leads only in light chapters and as the single signature accent elsewhere.
3. Dusty rose is occasional (italic emphasis, small labels), never a section colour.
4. Warm stone is for subtle surfaces and quiet dividers.
5. Ash is secondary typography ONLY where the table above permits.
6. White is permitted where readability requires it.
7. Green, amber are reserved for real system status (live, in development). Red is reserved for errors. Never decoration.
8. Prohibited everywhere: neon green, electric purple, random blue or rainbow gradients, gold surfaces, glowing buttons, casino gradients, random per-card colours.

## Status colours

| Token | Hex | Meaning |
|---|---|---|
| `--color-status-live` | `#7da87b` | Deployed and reachable (verified) |
| `--color-status-dev` | `#b39664` | In development |
| `--color-status-archived` | `#77746E` | Archived or unavailable |

A project's screenshot colours belong to the project, never to the website identity.
