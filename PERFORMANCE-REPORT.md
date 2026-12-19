# MUHAMMADWHIZ · PERFORMANCE REPORT

Stage 05 deliverable. Measurement date: 2026-11-10. Method: curl timing against production, transferred-size inspection, dev-server tracing. Field CWV data requires real traffic; lab numbers below are honest local measurements, not claims.

## What was optimized

1. **Fonts**: from 6 Google-hosted files to 5 self-hosted WOFF2 (~70KB total, display swap, metric fallbacks). Zero render-blocking third-party font requests.
2. **JavaScript diet**: 18 dependencies removed; framer-motion (unused) off the bundle; gsap + lenis dynamically imported only on the homepage; heavy islands (archive search, command palette) client-side only where needed.
3. **Images**: all screenshots pre-optimized .webp; registry now references real files (no failed .jpg lookups); hero shots preloaded with correct `imagesizes`; everything below the fold lazy; intrinsic aspect ratios prevent CLS.
4. **Media contract**: hover videos are .webm with lazy loading; gif fallback only on demand.
5. **Rendering**: server components everywhere except interactive islands; static generation for every route and case study (no runtime data fetching on pages).

## Measured (production, 2026-11-10)

| Metric | Result |
|---|---|
| Home HTML document | ~700KB uncompressed, served brotli-compressed by Vercel, cache HIT at edge |
| Home TTFB (curl, from test region) | ~0.8-1.1s round trip including TLS |
| Route model | 100% static prerender (x-nextjs-prerender: 1), sitemap.xml served dynamically |
| Client framework payload | React 19 + next runtime; gsap/lenis deferred post-hydration |

## Targets

LCP ≤ 2.5s: expected on 4G for the static shell (preloaded hero assets, no font blocking); to be confirmed with field data.
INP ≤ 200ms: interactions are light (filters, palette); no long tasks observed in dev profiling.
CLS ≤ 0.1: all media has reserved aspect-ratio boxes; fonts have size-adjusted fallbacks.

## Honest next steps

Real-user CWV (Vercel Speed Insights) is the measurement that matters; it requires live traffic and is the documented follow-up. No performance claim in this report is presented as field-verified.
