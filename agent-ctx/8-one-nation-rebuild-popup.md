# 8 — 1Nation site rebuild + Youth Club event popup (Nov 29, 2026)

## Outcome
- Live URL: https://one-nation-pk.vercel.app (Vercel project one-nation-pk, prj_AOzCAZ07z3AlCeY8zVPk9C6j5KmY)
- Old live apex 1nationpakistan.org is a CF Worker (`one-nation-pakistan`) — CF API token REVOKED, so apex update is pending a fresh CF token.
- Wormhole r5y0ax (full source+env archive) EXPIRED ("Page Not Found"); 52dEQB (popup poster) downloaded fine.

## How source was recovered
- Found older one-nation-pk Vercel deployment dpl_FAozmGGgZ7eJgdmu5wvryz33KLWt (Aug snapshot).
- Pulled all 277 files via GET /v8/deployments/{id}/files/{uid} (JSON {"data": "<base64>"}).
- Snapshot had stale SQLite content -> synced live data from public APIs:
  - /api/page-content (64 records), /api/blog (19 posts, added videoUrl+gallery columns), /api/images (64, R2 paths kept).

## Key changes
- src/lib/db.ts — added Turso (libSQL) branch using @prisma/adapter-libsql v6.19: PrismaLibSQL is a FACTORY that takes {url, authToken} config, NOT a client instance. Env must be read with bracket access (process.env['X']) because Turbopack inlines dot access at build time.
- src/lib/auth.ts + src/middleware.ts — same bracket-access fix for JWT_SECRET/ADMIN_*.
- NEW src/components/ui-custom/EventPopup.tsx — Youth Club Abbottabad popup:
  - poster /campaigns/youth-club-abbottabad-2026.webp (from wormhole 52dEQB, optimized 2.5MB->199KB via sharp)
  - CTA 1 "Register now if you want to attend" -> https://youth-office-event-entry.vercel.app/
  - CTA 2 "Register now if you want to be volunteer" -> VOLUNTEER_URL const = '' (falls back to internal /?page=get-involved) — swap when user sends the volunteer link
  - auto-dismiss 12s w/ progress bar + countdown, manual close, Escape close, once-per-session (sessionStorage 1np_popup_dismissed), skips admin view
- NEW /api/upload (DB-backed, 5MB, admin-guarded by middleware) + /api/images/[id]/raw (public GET) + CmsImage.data TEXT column (local SQLite + Turso ALTER TABLE)
- prisma/schema.prisma — BlogPost.videoUrl/gallery, CmsImage.data

## Data stores
- Turso DB hosts all site tables (User, PageContent 64, BlogPost 19, CmsImage 64, etc.) + youth-event tables (registrations, auth_attempts) untouched.
- Passwords reset (bcrypt): hr@1np.com = 1NP-HR!2026@Abbottabad#77 ; admin@onenationpakistan.org = 1NP-Admin!2026#Ghazi$Khan
- Vercel env set (production+preview): TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, JWT_SECRET (1np-…), ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_EMAIL_LEGACY, ADMIN_PASSWORD_LEGACY, DATABASE_URL (dummy sqlite).
- All creds in /home/z/.secrets/one-nation/creds.json

## Verified live (agent-browser + curl)
- Popup renders (desktop+mobile), 12s auto-dismiss OK, manual close OK, attendee href OK.
- /api/page-content 64, /api/blog 19, /api/images 64, poster 200.
- signin hr + legacy admin 200; /api/volunteer-apply POST->Turso write OK then admin DELETE cleanup OK.
- CMS upload route live (DB-backed) so image uploads survive serverless.

## Pending
- Fresh Cloudflare API token from user -> redeploy worker one-nation-pakistan with popup (then apex shows popup too). IMPORTANT when redeploying CF: read worker settings first and use keep-vars so existing Postgres bindings are not wiped.
- Volunteer registration URL -> set VOLUNTEER_URL in EventPopup.tsx and redeploy.
- Old CF worker still serves apex with OLD popup (Haya/Medical camp) until token arrives.
