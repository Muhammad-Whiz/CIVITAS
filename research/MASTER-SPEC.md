# MASTER CINEMATIC SPEC — 9 reference sites distilled (EDITION 02)

## 1. herasymenkox.com — river pages (TOP PRIORITY)
- PINNED giant title (~16-20vw, 2 lines, caps, tight) stays centered while scenes flow under/over it ("river")
- Per-slide hard color theming (bg+text pairs flip between slides: flat cinematic solids + photography)
- Persistent HUD chrome 4 corners: brand TL, segmented pill nav TC (with live counts), section indicator TR (01||02||03, active underlined), live clock BL (CITY, UA_HH:MM:SS ticking), project counter BC (001 [] 005), (c)year BR
- Feature strips A./B./C. pinned bottom with tiny mono copy
- Letter-by-letter reveals, mono metadata ("MILTECH / 2026"), crosshair marks, watermark letter at edge

## 2. digitalofthings.studio — orbs
- Large soft heavily-blurred gradient light fields (2-4 blobs) drifting slowly, colors bleeding into each other, WebGL canvas
- (site timed out from sandbox; pattern from brief + known style: soft ambient, no particles)

## 3. fragment.im — hero
- Black bg; giant THIN-weight headline, 3 short lines, sentence case with periods ("One designer. / Clear direction. / Complete execution.")
- One 3D visual cascade top-right (diagonal balance); sub copy small; light pill CTA uppercase
- 3D canvas persists as fixed layer while content scrolls over it
- Sections: word-reveal paragraph with mono side label ("ABOUT ME"), giant thin stats (15/10/110), services list huge thin lines with diamond markers, tag pills with bullets, mono "RECENT WORK" labels, "LEARN MORE →"

## 4. douglus.co — user's own site (flow/identity)
- Editorial mixed-weight serif name (fashion type), organic watercolor blobs ambiance, locked full-screen hero
- Corner meta: availability note TL, Menu TC, "Archive vol.2" TR (accent), italic serif sign-off BL, "Layout: Fine/Bold" toggle, stacked underlined links BR
- Calm spacing, art-gallery feel

## 5. hanusek.com — project presentation
- Dark cinematic photo hero; giant bold headline with ONE accent word in orange; chip label "S. 00 · HANUSEK STUDIO"
- Info cards bottom: eyebrow (FLAGSHIP/SELECTED) + title + arrow line
- Orbit thin circles + satellite dots; SOUND OFF toggle pill
- Light sections: chip "S.02 · HERITAGE TO AGENTIC", headline mixing sans bold + gray + ITALIC SERIF accent words; blueprint-grid figure panel with FIG. caption; technical diagrams (boxes -> circle -> out) with animated dots
- Sticky two-column sections

## 6. incroy.com — scroll character
- Bold sans headline, final words in serif italic accent color
- Halftone dot field fading from side
- Curved dome section transitions (huge arc radius next section, tab label attached)
- Word/line scroll reveals

## 7. suho.studio — cinematic scroll
- Full-screen 3D scene bg, brand block "Suho. VIDEO EDITOR.", rotating word cycler ("EDITING STORIES THROUGH [SFX/...]"), "KEEP SCROLLING ↓", vertical side meta "Made by ... (c) 2026"
- Dark + single red beam accent

## 8. ntch.design — craft standard
- Extreme character: CRT TV frame + vignette, halftone texture, chromatic aberration, custom lettering, sticker badges ("OPEN TO WORK"), floating 3D orb with logo
- Every element intentional; texture + light bloom; bold personality

## 9. fabiantjoeaon.com/project/astral-rift — cinematic project detail
- Full-bleed WebGL scene, title reveal, meta (name TL, "CREATIVE TECHNOLOGIST" mono meta, big title, description)
- Chapters with scroll-driven scenes, next-project list
- (WebGPU blocked in headless; skeleton + known pattern used)

# UNIFIED DESIGN LANGUAGE FOR MUHAMMADWHIZ (EDITION 02)

## Palette (80/15/5)
- Midnight Obsidian #151413 (base bg), Royal Ivory #F4F0E8 (light bg / text on dark)
- Signature Oxblood #542A35 (15% accent: accent words, slide themes, beams)
- Antique Champagne #A58A67 (5%: metadata, details, gradients)
- Warm Taupe #B6A99A, Ash #77716B (support)
- Per-slide river themes: obsidian/ivory, oxblood/champagne, taupe/obsidian, ivory/obsidian

## Type
- Display: Archivo (variable, tight, caps for river titles; thin-to-black weights) 
- Serif accent: Instrument Serif italic (accent words in headlines, sign-offs)
- Mono metadata: IBM Plex Mono or Geist Mono (clock, counters, chips, labels)
- Body: Archivo / neutral grotesk

## Signature elements (build once, reuse)
1. WebGL Orbs canvas (fixed, ambient light fields: oxblood+champagne+taupe on obsidian; mouse parallax; reduced-motion static)
2. Preloader: obsidian curtain, counting mono %, wordmark reveal, curtain lift
3. HUD chrome (fixed 4 corners + center nav): brand TL, nav TC, section indicator TR, live Karachi clock BL, counter BC, (c) BR
4. River title system (GSAP ScrollTrigger pin): giant title pinned, theme color transitions per scene, statements flowing over, feature strips, media scenes
5. Chip labels: mono "S.01 · SELECTED WORK" black/ivory chips
6. Mixed headlines: sans bold + gray + serif-italic accent words
7. Halftone dot fields, crosshair marks, "||" separators, watermark letters
8. Word/line-mask reveals everywhere (GSAP), letter stagger for giant titles
9. Curved dome section transitions, rotating word cycler, marquee
10. Footer: giant CTA "LET'S TALK", clock, links

## Motion rules
- Lenis smooth scroll (reduced-motion gated), GSAP ScrollTrigger pin/scrub
- Easing: expo/power4; durations 0.8-1.2s; staggers 0.03-0.06
- No custom cursor, no cheap particles, no over-parallax
