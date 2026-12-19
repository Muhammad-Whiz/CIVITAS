# MUHAMMADWHIZ · ROUTE MAP

Stage 02 deliverable. All routes implemented, verified live (HTTP 200 via curl and browser), unknown slugs 404.

| Route | Type | Status | Notes |
|---|---|---|---|
| `/` | Homepage (Stage 03 rebuilds it) | 200 | Chapter-based single page until Stage 03 |
| `/about` | Static server page | 200 | Verified biography, capabilities, now |
| `/work` | Static + client archive island | 200 | Search, category+status filters, URL params |
| `/work/[slug]` | SSG × 30 | 200 | dynamicParams=false; unknown slug → 404 |
| `/ventures` | Static | 200 | Active + planned groups, honest legend |
| `/ventures/[slug]` | SSG × 7 | 200 | Unknown → 404 |
| `/thinking` | Static | 200 | Honest drafting state (all articles are drafts) |
| `/thinking/[slug]` | SSG × 0 published | 404 for drafts | Correct: drafts never render |
| `/humanity` | Static | 200 | Humanity OS as declared direction |
| `/contact` | Static + form island | 200 | Honeypot, aria-live, designed states |
| `/api/contact` | POST endpoint | verified | 415/413/429/400/200 all exercised |
| `/privacy`, `/terms` | Static | 200 | Actual practices, honest terms |
| `/styleguide` | Internal | 200 | noindex |
| `/sitemap.xml` | Generated | 200 | 46 URLs, drafts structurally excluded |
| `/robots.txt` | Generated (public/robots.txt removed) | 200 | Points to sitemap |
| `not-found.tsx` | Branded 404 | verified | Monogram + archive link |
| `error.tsx` | Recoverable boundary | implemented | Never leaks err |
| `global-error.tsx` | Critical fallback | implemented | Self-contained, zero imports |

Deep-link, refresh and back/forward behaviour: verified via direct curl access plus browser navigation during development. All metadata via `pageMeta()` with canonical URLs; case studies and ventures use guarded `generateMetadata`.
