# MUHAMMADWHIZ · DESIGN RESEARCH

Stage 00 deliverable. Research only, no code was changed.
Method: each reference was loaded in a real headless Chromium (agent-browser), a screenshot was captured, and the rendered title and layout were recorded. Access failures are stated plainly. Nothing below is copied; all lessons are synthesized into original MuhammadWhiz direction.

## Access log

| Reference | URL | Access result | Evidence |
|---|---|---|---|
| Apple | apple.com | Accessed | Rendered homepage captured (/tmp/ref-apple.png) |
| Gucci | gucci.com | Blocked | net::ERR_HTTP2_PROTOCOL_ERROR, page never rendered |
| Louis Vuitton | louisvuitton.com | Blocked for bots | "Access denied / Accès refusé" interstitial captured |
| Nike | nike.com | Accessed with cookie overlay | Homepage + consent dialog captured |
| Palantir | palantir.com | Partially rendered | Header and chrome rendered; canvas body stayed black in headless |
| Bloomberg | bloomberg.com | Blocked | "Are you a robot?" challenge captured |
| Stripe | stripe.com | Accessed (geo redirect to /en-hk) | Rendered homepage captured |
| Linear | linear.app | Accessed | Rendered homepage captured |
| Aesop | aesop.com | Blocked | "Just a moment..." Cloudflare challenge captured |
| Vercel | vercel.com | Accessed | Rendered homepage captured |

Six of ten references were fully or partially observed. Four were blocked by bot protection; for those, no layout claims are made below beyond the block pages themselves. Their published design reputations are cited only as context and are marked unverified.

## Per-reference observations and lessons

### 1. Apple (accessed)
Observed: dense promo grid of product tiles, each tile owns one message and one background colour; extremely short headlines ("Gifts they'll love."); slim dark translucent nav; region banner handled politely above the fold.
Lessons for MuhammadWhiz:
1. One idea per viewport segment. Every section gets a single message and a single job.
2. Headlines live in the range of 3 to 6 words; the detail sentence carries the nuance.
3. The product (or project) is the hero image; chrome stays thin and quiet.

### 2. Gucci (blocked, unverified observations only)
Observed: only the TLS failure. No layout studied, no claims made.
Lesson for MuhammadWhiz: prestige brands gate aggressively; our site must stay open, fast and crawlable, which is itself a competitive advantage over blocked luxury sites.

### 3. Louis Vuitton (blocked for bots)
Observed: even the denial page is on-brand (monogram trunk photograph, bilingual copy, quiet serif voice). That is a real, verifiable lesson.
Lessons for MuhammadWhiz:
1. Brand discipline must extend to every edge state: 404, error, empty states.
2. Heritage reads through restraint: one monogram, one accent, generous darkness.
3. Copy voice (bilingual calm) shows that tone consistency is part of identity.

### 4. Nike (accessed, cookie overlay)
Observed: full-bleed lifestyle imagery, uppercase condensed display type ("CELEBRATE HOME TEAM"), consent dialog styled in the same system as the store.
Lessons for MuhammadWhiz:
1. Bold storytelling works when type carries the shout and imagery carries the story.
2. Utility surfaces (dialogs, filters) must obey the same design system as marketing surfaces.
3. A single recurring verbal device (Just Do It energy) builds memory; our equivalent is the WHIZ monogram and the archive numbering.

### 5. Palantir (partially rendered)
Observed: near-total darkness, white-on-black nav, rectangular unrounded "Get Started" block, no decoration. The serious-technology positioning is achieved with black space and hard edges.
Lessons for MuhammadWhiz:
1. For enterprise credibility, remove roundness, remove glow, keep black.
2. Squared interactive elements read as engineered, not decorated.
3. Say what the software does in plain declarative sentences; avoid adjectives.

### 6. Bloomberg (blocked, unverified observations only)
Observed: bot challenge only; no layout studied.
Lesson for MuhammadWhiz: information density done well (Bloomberg's known strength, unverified here) comes from strict typographic hierarchy, not from cramming. Our archive metadata (year, status, category) must use a fixed mono-label system so density stays legible.

### 7. Stripe (accessed)
Observed: enormous headline with a two-tone underline effect, structured mega-nav, proof strip of customer logos, data callout line above the headline ("Global GDP running on Stripe: 1.74709735%").
Lessons for MuhammadWhiz:
1. A live, honest number above the headline creates instant credibility (ours: verified deployment count and last-verified date, real data only).
2. Navigation must expose the whole product surface (Work, Ventures, Thinking) in one glance.
3. Their signature gradient is their brand device; ours is the burgundy signature accent. Do not imitate their gradient, our palette forbids it.

### 8. Linear (accessed)
Observed: black canvas, one giant sans headline, two short supporting lines, almost no chrome, product UI peeking below the fold.
Lessons for MuhammadWhiz:
1. Confidence is expressed by how little competes with the message.
2. Sub-lines should be two short sentences maximum.
3. Dark themes need deliberate micro-contrast (borders at 8 to 12 percent ivory) or they collapse into mush; Linear's separators are visible but quiet.

### 9. Aesop (blocked)
Observed: Cloudflare interstitial only; no layout studied.
Lesson for MuhammadWhiz: Aesop's known editorial retail style (unverified here) teaches one safe thing from print culture generally: slow reading is a luxury. Long-form pages (About, Humanity) must be typeset like a magazine feature, with wide measure control and real pull quotes.

### 10. Vercel (accessed)
Observed: near-white canvas, one black triangle glyph with a soft shadow, huge two-line headline "Agentic Infrastructure", three quiet feature lines right-aligned, black pill CTA.
Lessons for MuhammadWhiz:
1. A single recognizable glyph can carry an entire hero; our MW monogram must be strong enough to do exactly this.
2. Developer-grade aesthetics: monochrome base, one accent, hard geometric shadows, no gradient noise.
3. Right-aligned quiet feature lists create asymmetric editorial balance; adopt this layout rhythm.

## Cross-brand synthesis for MuhammadWhiz

1. Dominance of one mark. Apple's apple, LV's monogram, Vercel's triangle, Palantir's wordmark block. MuhammadWhiz needs the MW signature to function at that level: custom drawn, readable at 16px, drawable as animation.
2. Two backgrounds, one accent. Dark obsidian and warm ivory carry the site; burgundy is the only signature colour; dusty rose and gold are demoted to rare editorial accents. This matches the mandated 60/30/10 discipline.
3. Typographic hierarchy is the interface. Display serif (editorial voice), humanist sans (body), mono (technical labels). Every reference that felt premium used three or fewer families.
4. Density with dignity. Bloomberg-style information architecture for the archive: fixed mono labels, tabular alignment, honest status tokens. No casino colour coding.
5. Edge states are brand states. LV's denial page proved it. Our 404, error, empty and offline states must be fully art-directed.
6. Motion as punctuation, not decoration. Linear and Vercel barely animate; Apple animates to explain. Our rule: motion explains or reveals, never entertains.
7. Honesty as positioning. Palantir's declarative tone plus Stripe's live proof line, expressed in MuhammadWhiz voice: real screenshots, real statuses, verified dates, no invented metrics.

## Direct influence on the redesign

- Hero: Vercel/Linear composition (huge editorial headline, monogram as the glyph, two sub-lines) with the MW draw-on signature as the signature moment.
- Archive: Bloomberg/Palantir information discipline in an Apple-like tile rhythm, but with asymmetric editorial compositions per project (brief requirement).
- Type system: Instrument Serif replaces Cormorant for display (sharper editorial personality per the brief), Manrope stays, IBM Plex Mono stays. Pinyon Script is removed entirely; the signature becomes pure SVG artwork.
- Palette: adopt the user-mandated tokens verbatim (obsidian #171614, ivory #F3EFE6, burgundy #542C35, warm stone #A89783, dusty rose #B98F91, ash #77746E) and retire the current near-miss values and the gold accent.
- Edge states: 404 already strong; error.tsx, global-error.tsx and empty states get the same treatment.
- Motion: GSAP + Lenis retained from the current stack, restrained per the brief, always reduced-motion aware.
