# MUHAMMADWHIZ · PROJECT DATA SCHEMA

Stage 02 deliverable. The registry is the single source of truth; pages are views.

## Record shape (`RegistryProject` in src/data/registry.ts)

| Field | Type | Notes |
|---|---|---|
| id | string | = slug |
| slug | string | URL key, validated against real routes |
| title / tagline / description[] / features[] / tech[] / role | content | Honest, verified only |
| category | `platform \| client \| lab` | Drives filters and counts |
| status | `live \| unavailable` (+ `experimental \| development \| archived` reserved) | Truthful, verified against live URL |
| year | string | |
| shots | `{ desktop?, mobile?, gif? }` | Real captures; stored .jpg names render via .webp (normalization scheduled Stage 04) |
| featured | boolean? | Featured treatment in archive |
| layout / accent | editorial presentation hints | |
| url | string | Rendered only through `safeExternalUrl()` |
| **visibility** | `published \| draft \| private` (default published) | THE publication gate |

## Publication guarantee

Public surfaces (pages, sitemap, search, navigation) consume ONLY `publishedProjects()`. Drafts and private records are structurally unreachable: `/work/[slug]`, `/ventures/[slug]`, `/thinking/[slug]` all use `generateStaticParams` over published helpers + `dynamicParams = false` + `notFound()`. Verified: draft article slug returns 404, absent in HTML and sitemap.

## Ventures (`src/data/ventures.ts`)

`state: active | experimental | in-development | planned` — honest labels; active = deployed and maintained; planned = ambition on paper (Humanity OS is declared planned, never presented as shipped).

## Articles (`src/data/articles.ts`)

`visibility: published | draft`. Three drafts seeded for future writing; `publishedArticles()` / `findArticle()` exclude them everywhere.

## Adding a project (the whole workflow)

1. Append a record to `src/data/projects.ts` (fields above).
2. Drop real screenshots into `public/shots/` (d-*, m-*, flow-*).
3. Nothing else. Archive, case study, sitemap, search and counts derive automatically.
