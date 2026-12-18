# PINEHILLS INAHS — DEVELOPER HANDOVER
**Goal: a new developer can run, extend and operate this platform without the original team.**

## 1. Overview

PineHills Institute of Nursing and Allied Health Sciences (Abbottabad, PK) runs ONE Next.js application that serves:

| Surface | URL (dev) | Production origin |
|---|---|---|
| Public website | `/` | `pinehills.edu.pk` |
| School website | `/school/*` | `school.pinehills.edu.pk` (middleware rewrite) |
| CMS (admin ERP) | `/cms/*` | `cms.pinehills.edu.pk` / `admin.pinehills.edu.pk` / `erp.*` (middleware rewrite) |
| Legacy admin panel | `/admin/*` | same worker |
| Student portal | `/portal/*` | `pinehills.edu.pk/portal` |
| APIs | `/api/*` | shared, root-level (all subdomains) |

## 2. Stack

- Next.js 16.1.1 (App Router, Turbopack dev), React 19, TypeScript 5
- Tailwind CSS 4 + shadcn/ui (New York) + Framer Motion
- Data: **Cloudflare D1 (SQLite)** in production via OpenNext driver adapter; **local SQLite file** (`db/custom.db`) in dev. Both behind the same helpers (`src/lib/d1.ts`) — raw SQL with `?` params.
- Auth: bcrypt (cost 12) + `jose` JWT HS256 in HttpOnly cookie `ph_session`; `tokenVersion` = instant global revocation; roles enforced **server-side** (`src/lib/auth.ts` `requireRole`) — middleware is UX, not the boundary.
- Rate limiting: KV binding `RATELIMIT` (local fallback in-memory).
- Hosting: Cloudflare Workers via `@opennextjs/cloudflare` (`wrangler.jsonc`: worker `pine-hills-inahs`, D1 `pine-hills-db`, KV `RATELIMIT`).
- Fonts: Space Grotesk (display), Inter (body), IBM Plex Mono (labels) — see `src/app/layout.tsx`.
- Brand colors: pine green `#0b1f17`, gold `#f0a500` — **never change** (seasonal decorations are additive only).

## 3. Local development

```bash
bun install
# .env (never commit):
#   DATABASE_URL="file:./db/custom.db"
#   AUTH_SECRET="<48+ random bytes>"
bunx prisma db push          # create/update local schema
bunx tsx prisma/seed.ts      # institutional seed — set SEED_*_PASSWORD envs first
bun run dev                  # http://localhost:3000 (tee to dev.log)
```

Seeded accounts (passwords set via `SEED_ADMIN_PASSWORD`, `SEED_ERP_PASSWORD`, `SEED_STUDENT_PASSWORD`, `SEED_STAFF_PASSWORD` — printed once at seed time):
`admin@pinehills.edu.pk` (SUPER_ADMIN) · `md@pinehills.edu.pk` (SUPER_ADMIN) · `faculty@pinehills.edu.pk` (FACULTY) · `student@pinehills.edu.pk` (STUDENT, roll PH-2023-014).

## 4. Environment variables

| Var | Required | Purpose |
|---|---|---|
| `AUTH_SECRET` | YES (≥32 chars) | JWT signing. App **fails closed** if missing/short. |
| `DATABASE_URL` | dev only | Local SQLite path. (Workers use the D1 binding, not this.) |
| `SEED_*_PASSWORD` | seed only | Initial account passwords. |
| `CLOUDFLARE_API_TOKEN` / wrangler auth | deploy only | CI/CD deploy. |
| Future: R2 creds, Neon `DATABASE_URL`, OAuth creds | when provisioned | See Delivery Report §H. |

Never commit `.env*`, never print secrets in logs (existing code already avoids this).

## 5. Repository map (key paths)

```
src/app/                    routes: public pages, /admin, /cms, /portal, /school, /developer
src/app/api/
  auth/*                    login/session/forgot/reset/change/magic/stop-impersonation
  admin/*                   announcements applications campaign documents events faculty
                            frontdesk hostel inquiries inventory leaves lms media
                            parent-portal recognition requests seasonal scholarships
                            settings staff students transport vouchers
  portal/*                  me, fees/voucher, requests
  cms/pdf/*                 certificate / dmc / salary-slip (pdf-lib)
  media/[id]                public media delivery (immutable cache)
  seasonal, apply, contact, newsletter, careers, campaign, settings
src/lib/
  db.ts d1.ts               Prisma client + D1-compatible adapter (works local AND Workers)
  auth.ts middleware        sessions, roles, guards
  media.ts                  media validation + chunked blob storage (MediaChunk)
  seasonal.ts               PKT scheduling engine + presets
  audit.ts rate-limit.ts    audit trail + limiter
  portal-data.ts            authoritative student dashboard loader
src/components/
  site/                     public website (header/footer/home/hero/seasonal-decorations…)
  cms/                      CMS shell + module managers (cms-media-manager, cms-seasonal-manager, cms-requests-manager…)
  portal/                   portal shell + panels (portal-requests-panel…)
  ui/                       shadcn/ui (do not edit casually)
prisma/schema.prisma        ~60 models (users→students→fees→exams→inventory→seasonal→requests→notifications)
prisma/seed.ts              institutional seed (verified data only)
docs/                       directive + delivery + deployment + this file
```

## 6. Database migrations

- **Local:** `bunx prisma db push` (dev only).
- **Production D1:** write raw SQL into `prisma/migrations/<name>.sql` and run
  `wrangler d1 execute pine-hills-db --remote --file=prisma/migrations/<name>.sql`.
- This build's additive D1 migration: `prisma/migrations/directive-buildout.sql`
  (creates `SeasonalTheme`, `StudentRequest`, `Notification`, `SystemNotification`,
  `MediaChunk`; extends `MediaAsset` with alt/caption/uploadedBy).
- Rules: additive first; never drop columns on production without a verified backup (`wrangler d1 export` → test restore); log record counts before/after.

## 7. Role & permission matrix (enforced in every API route)

| Capability | SUPER | ADMISSIONS | ACADEMIC | FINANCE | FACULTY | CONTENT | STUDENT |
|---|---|---|---|---|---|---|---|
| CMS access | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Media upload/edit | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| Seasonal themes | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ |
| Review student requests | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Applications pipeline | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Fees/vouchers | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ | ❌ |
| Exams/DMC/certificates | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Students/staff mgmt | ✅ | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Portal (own data only) | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

## 8. Media system internals (why images no longer break)

1. Upload → server validates (whitelist + magic bytes + cap) → random key
2. Bytes stored base64-chunked in `MediaChunk` rows → survive deploys (Workers FS is ephemeral — the OLD failure cause)
3. Delivered via `/api/media/[id]` with `Cache-Control: immutable` → URL is permanent
4. Metadata in `MediaAsset` (folder/tags/alt/usedIn) → searchable library
5. R2 migration path: add R2 write in `storeUpload()` and keep `url` mapping — no UI change.

## 9. Seasonal themes internals

- Engine `src/lib/seasonal.ts` compares today **in PKT** against `startMonth/Day–endMonth/Day` windows (supports year-wrap). Highest `priority` wins overlaps. `isActive` is the master switch (CMS toggle).
- Islamic dates: admin sets the exact Gregorian window per year (official announcements), then activates. Never hardcode.
- Decorations config lives in `decorationsJson` (snowfall/lanterns/flags/lights/stars/moon). UI renders via `seasonal-decorations.tsx`; respects `prefers-reduced-motion`; never touches brand colors.

## 10. Student requests workflow

`Submitted → Under Review → Additional Information Required → Approved/Rejected/Completed`
- Reviewers: SUPER/ADMISSIONS/ACADEMIC/FINANCE admins (CMS → Student Requests)
- Every decision writes an `AuditLog` row + `Notification` row for the student
- **No request mutates enrollment automatically.** If enrollment should change, a registrar performs it explicitly in CMS → Students.

## 11. Testing checklist (manual, after changes)

1. `bun run lint` (CI machine with ≥4 GB heap; sandbox OOMs on full project)
2. Routes: `/`, `/about`, `/academics`, `/admissions`, `/apply`, `/news`, `/developer` → 200
3. Anonymous: `/cms/requests` → 307; `/portal/dashboard` → 307; `/api/admin/media` POST → 401
4. Roles: student login → only own data; CONTENT_EDITOR → no request review
5. Upload: valid PNG → 201 + serve 200; spoofed/oversize → 415/413
6. Seasonal: temporarily widen a window → `/api/seasonal` shows theme → restore
7. `tail dev.log` for `⨯` errors

## 12. Troubleshooting

| Symptom | Cause → Fix |
|---|---|
| Login always fails locally | `DATABASE_URL` missing/wrong → set `file:./db/custom.db`, re-push |
| `AUTH_SECRET` error at runtime | Missing env → generate 48-byte secret, deploy env var |
| 500 on `/cms/*` APIs locally | Local dev must use Prisma fallback — ensure `src/lib/d1.ts` untouched |
| Images 404 after deploy (historic bug) | Fixed by Media Library; if legacy refs 404, files were never in repo (e.g. old `kmu-admission-*.png`) → upload via CMS → `/cms/media` |
| D1 "SQL statement too large" | Use chunked writes pattern (see `media.ts`) |
| Prisma engine error on Workers | Use `d1Query*` helpers in API routes, not raw Prisma client |

## 13. Known limitations

- Full-project ESLint needs ≥4 GB heap
- Media 5 MB/file, DB-blob storage (R2 migration pending credentials)
- Attendance returns honest empty state (no source data yet — by design, spec §19)
- `/dashboard` URL (post-login redirect) 404s if visited directly — cosmetic, pre-existing; portals live at `/cms` and `/portal`

## 14. Rollback

- Deploys are Workers versions — `wrangler versions list` / rollback in Cloudflare dashboard
- DB: keep `wrangler d1 export` snapshots before each migration; restore = import + verify counts
- This repo: tag releases (`git tag prod-YYYYMMDD`) before every production cutover
