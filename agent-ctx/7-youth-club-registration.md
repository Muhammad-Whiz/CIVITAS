# Task 7 — Youth Club Abbottabad, Participant Registration

Status: COMPLETE. Lint passes (`bun run lint` clean). Dev server verified end-to-end
(browser golden path + curl API tests). No runtime errors in dev.log.

## What was built

A complete registration platform for Youth Club Abbottabad events (deploy target:
https://youth-office-event-entry.vercel.app).

### Pages
- `/` (src/app/page.tsx) — participant registration form: 8 fields in 4 numbered
  section cards, real-time validation (react-hook-form, onBlur + reValidate onChange),
  age-bracket radio cards, attendees stepper (-/+), invisible honeypot, double-submit
  guard (state + disabled+spinner), animated success screen (framer-motion checkmark,
  copyable YCA-XXXXXX reference, full summary card, "Register another participant"
  reset). Server errors shown in an Alert while preserving form data; per-field
  server errors mapped back onto inputs.
- `/admin/login` — centered lock-icon card, email+password, generic
  "Invalid email or password" error, auto-redirect to /admin if session already valid.
- `/admin` — protected dashboard: sticky header (title, live pulse indicator with last
  update clock, admin email, logout), 4 stat cards (Total Registrations, Total
  Participants, Today in PK time, Age Brackets with percentage bars), search
  (debounced 400ms) + age/city dropdown filters, desktop table (sticky header,
  scrollable) and mobile card list, row detail dialog with ALL data + copy reference +
  per-record CSV download, Export CSV button. Live polling every 10s via
  setInterval+fetch (skips when tab hidden); verified live: a new submission appeared
  automatically within 10s.

### API routes (all `dynamic = force-dynamic`, node runtime)
- POST `/api/register` — full server-side validation mirroring client (shared
  src/lib/yca/validation.ts), honeypot rejection, mobile normalization to
  +923XXXXXXXXX (accepts 03XX / +92 / 92 / 0092 forms), duplicate guard (same
  normalized mobile + same name within 10 min -> 409), unique reference generation
  (YCA- + 6 chars, unambiguous charset, retry on collision), returns
  { ok, reference, summary }.
- POST `/api/admin/login` — env-credential compare (constant-time via sha256+
  timingSafeEqual), in-memory rate limit (max 5 failed attempts per IP per 10 min,
  429 with Retry-After), sets HttpOnly+Secure+SameSite=Lax signed cookie
  (HMAC-SHA256 via node:crypto over base64url payload {role,exp}, 8h expiry).
- POST `/api/admin/logout` — clears cookie.
- GET `/api/admin/me` — session check + admin email (used for guard + header).
- GET `/api/admin/registrations` — session-guarded; q (name/mobile, handles 03xx vs
  +92 stored form via mobile_norm), age, city (treats client sentinel "all" as
  no-filter), limit/offset; returns { rows, total, limit, offset }.
- GET `/api/admin/registrations/[id]` — single record (404 if missing).
- GET `/api/admin/registrations/[id]/download` — single-record CSV attachment.
- GET `/api/admin/stats` — totals, participants sum, today (Asia/Karachi day start),
  age breakdown, top cities.
- GET `/api/admin/export` — all rows CSV (BOM, formula-injection guard,
  Content-Disposition).
- GET `/api/health` — { ok, service, db: connected|unavailable }.

### Libs (src/lib/yca/)
- db.ts — Turso client from process.env only; ensureSchema matches the SHARED
  production table exactly (it already existed remotely with extra columns:
  mobile_norm NOT NULL, client_nonce, status). INSERT writes mobile (raw) +
  mobile_norm (canonical). Indexes on created_at + mobile_norm.
- session.ts — sign/verify token, guardAdmin() used by every admin route.
- rate-limit.ts — sliding-window in-memory failure counter per client IP.
- validation.ts — shared validators + friendly messages (single source of truth).
- csv.ts — CSV builder (escapes, BOM, formula-injection guard) + recordToText.
- time.ts — PK-timezone helpers (today start, date stamp, formatters).
- types.ts — shared client/server DTOs.

### Env (.env.local, gitignored — `.env*` already in .gitignore)
TURSO_DATABASE_URL, TURSO_AUTH_TOKEN (given), ADMIN_EMAIL, ADMIN_PASSWORD (given),
SESSION_SECRET (fresh 64-char hex generated via openssl). All read strictly from
process.env; never hardcoded, never logged.

### Legacy cleanup
Removed the previous MuhammadWhiz portfolio app from src/ (routes about/contact/
humanity/privacy/terms/thinking/ventures/work, api/contact, api/status, template,
sitemap, robots, cinema/home/whiz/motion components, data/config/lib branches,
use-hotkeys, assets). Rewrote layout.tsx (metadata + Manrope/Plex Mono + sticky
footer wrapper), globals.css (stone + amber shadcn tokens, slim scrollbar), error/
global-error/not-found pages, favicon icon.svg. Kept all shadcn ui components, the
pre-existing humaneos-site folder and other non-src artifacts untouched.

## Key decisions / deviations
- The remote Turso DB already contained a `registrations` table richer than the spec
  (mobile_norm NOT NULL, client_nonce, status) plus an `auth_attempts` table — I
  adapted the code to that schema instead of fighting it; spec-mandated dedupe is
  implemented on mobile_norm + name (10-min window). `status` defaults 'confirmed'.
- Auth rate limiting is in-memory per spec (resets on cold start; Vercel serverless
  means per-instance). The existing auth_attempts table is not used by my code.
- TanStack Query not in package.json -> used setInterval + fetch for live polling.
- Mobile column stores the raw input (display), mobile_norm the canonical form; the
  admin list shows the raw input, CSV export shows both raw + label formats.
- Dev note: during dev I inserted 3 clearly-labeled smoke rows and deleted them
  afterwards (verified only the pre-existing "Test user" row remains).

## Verification done
- bun run lint: clean.
- curl: health ok/db connected; register valid/409 duplicate/400 invalid/400
  honeypot; admin login 401/200+cookie; all admin APIs 401 without cookie; filters,
  search by name + by 03xx mobile; stats correct; export + single-record download
  headers verified; rate limit 6th attempt 429 (correct creds also blocked while
  another IP unaffected); logout clears cookie.
- agent-browser: full golden path (fill form -> success screen with reference
  YCA-BZJG82 -> copy button -> reset), admin login -> dashboard stats/table/detail
  dialog/search/empty state, live poll picked up a new submission, unauthenticated
  /admin redirects to /admin/login.
- dev.log: no errors, all routes 200/401 as expected.
