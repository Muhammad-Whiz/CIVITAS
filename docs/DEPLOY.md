# Deploying Pine Hills INAHS to Cloudflare

The site is a standard Next.js 16 (App Router) app and deploys to Cloudflare Workers via **OpenNext**.

## One-time setup

```bash
bun add -d @opennextjs/cloudflare wrangler
wrangler d1 create pine-hills-db     # put the returned database_id into wrangler.jsonc
wrangler d1 execute pine-hills-db --remote --file=./prisma/migrations/...sql   # or push schema (see note)
```

### Database note

Local dev uses SQLite via Prisma (`db/custom.db`). On Cloudflare, use **Prisma with `@prisma/adapter-d1`**
(driver adapters) pointed at the D1 binding above, or swap `src/lib/db.ts` to a D1-compatible client.
All API routes and the portal/CMS are DB consumers (auth, campaign, applications, audit, …).

### Required environment variables (production)

```bash
AUTH_SECRET="<openssl rand -base64 48>"   # REQUIRED — JWT session signing (min 32 chars)
DATABASE_URL="file:./db/custom.db"
```

Without `AUTH_SECRET` the app falls back to a development secret — never deploy that way.


## Build & deploy

```bash
bunx opennextjs-cloudflare build
bunx opennextjs-cloudflare deploy
```

Preview locally on the worker runtime:

```bash
bunx opennextjs-cloudflare preview
```

## Custom domain

1. Add `pinehills.edu.pk` (or subdomain) as a zone on Cloudflare.
2. Workers & Pages → `pine-hills-inahs` → Triggers → Custom Domains → bind the domain.
3. Update `SITE_URL` in `src/app/layout.tsx`, `src/app/sitemap.ts`, and `src/app/robots.ts` to the production domain.

## What's already production-ready

- SEO: metadata, OpenGraph, sitemap.xml, robots.txt
- Light/dark themes with system preference + localStorage persistence
- Fully responsive from 320px to 2560px
- Accessible: semantic landmarks, aria labels, keyboard-operable menus
- Working API routes with zod validation (applications, contact, newsletter)
- Videos & images self-hosted in `/public` (served from CF edge cache)


## Production hardening checklist (spec §23–§29)

- [ ] Set a strong `AUTH_SECRET` (48+ random bytes)
- [ ] Change the seeded admin password immediately (`admin@pinehills.edu.pk`)
- [ ] Delete or disable demo accounts (`student@`, `faculty@pinehills.edu.pk`)
- [ ] HTTPS enforced at the edge (HSTS is sent automatically in production)
- [ ] Review middleware rate limits; add shared-store limiter if running multiple instances
- [ ] Schedule automated DB backups + one documented restore test
- [ ] Rotate session for an admin by incrementing their `tokenVersion`
