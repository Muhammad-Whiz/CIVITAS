# Pine Hills INAHS — Phase Execution Notes

**Purpose**: Every command, file edit, and fix pre-written so that when the user confirms the 5 inputs, execution is mechanical and instant. NO UI/UX/theme/colors changes anywhere in this doc.

**Source project**: `/home/z/my-project/downloads/pinehills-site/Pinehills-Signature-Site/`
**Status**: Audit complete (worklog.md Task 1 + 2). Awaiting user's 5 inputs.

---

## PRE-FLIGHT CHECKLIST (what the user must provide)

1. **GitHub PAT** (classic `repo` scope OR fine-grained Contents R/W + Administration R/W) + username/org + repo name
2. **DB decision**: A=D1(sqlite) / B=Neon-on-CF(Hyperdrive) / C=Vercel-Neon
3. **Confirm rotate** Neon pw `npg_5FUXfnb6Eris` + revoke Vercel OIDC token
4. **Demo accounts**: keep or purge (admin@/student@/faculty@pinehills.edu.pk)
5. **Videos**: keep in /public OR move to R2/Stream

---

## PHASE 0 — Security lockdown (DO FIRST, before any push)

### 0.1–0.2 User-side (rotate + revoke)
- Neon dashboard → rotate the password for `neondb_owner` on project `proud-cloud-75503581`. The old pw `npg_5FUXfnb6Eris` is leaked.
- Vercel → project `pinehills-signature` → Settings → OIDC → revoke the token (JWT with kid `mrk-4302ec1b670f48a98ad61dade4a23be7`).

### 0.3 History scrub — RECOMMENDED: Fresh-repo approach (verified working)

**Why fresh-repo over filter-repo**: We're pushing to a NEW private GitHub repo anyway, so we don't need the old history. The old history has only 3 commits with meaningless UUID messages — no real loss. Fresh-repo is simpler, faster, and more secure (old history with secrets stays in the local extraction, never pushed). `git filter-repo` is also NOT installed in this environment (pip blocked by PEP 668).

**Verified approach** (tested in Task 6):

```bash
SRC=/home/z/my-project/downloads/pinehills-site/Pinehills-Signature-Site
mkdir -p /tmp/pinehills-clean && cd /tmp/pinehills-clean

# Fresh git repo (no history = no leaked secrets in history)
git init -q
git config user.email "<your-email>"
git config user.name "<your-name>"

# Copy ONLY clean files — exclude all 33 junk paths + sandbox-only files + build artifacts
rsync -a \
  --exclude='.env' --exclude='.env.local' --exclude='.env.*.local' \
  --exclude='db/custom.db' --exclude='db/*.db' --exclude='db/*.db-journal' \
  --exclude='.zscripts' --exclude='.agents' --exclude='.claude' --exclude='skills-lock.json' \
  --exclude='tool-results' --exclude='upload' --exclude='download' --exclude='tests' \
  --exclude='next-env.d.ts' --exclude='tsconfig.tsbuildinfo' \
  --exclude='dev-run.log' --exclude='start-run.log' --exclude='start-run2.log' --exclude='start-run3.log' \
  --exclude='dev.log' --exclude='server.log' \
  --exclude='node_modules' --exclude='.next' --exclude='.git' --exclude='.vercel' \
  --exclude='Caddyfile' --exclude='start-dev.sh' --exclude='start-run*.log' \
  $SRC/ ./

# VERIFY no secrets leaked
grep -rn "npg_5FUXfnb6Eris\|VERCEL_OIDC_TOKEN" . 2>/dev/null && echo "SECRET FOUND — abort" || echo "CLEAN: no leaked env secrets"
# Note: the hardcoded dev-secret fallback in src/lib/auth.ts:48 + src/middleware.ts:10 WILL be present
# (it's source code, not an env file) — Phase 0.4 fixes it to fail-loud.

# Commit + push to new private repo
git add -A
git commit -m "Initial clean commit: Pine Hills INAHS site (security scrubbed, no leaked secrets)"
git remote add origin https://<token>@github.com/<user>/<repo>.git
git push -u origin main
```

**Verified outputs** (Task 6):
- 204 files copied (199 source + 5 root configs) — all 33 junk paths confirmed excluded
- `grep` for Neon password + Vercel OIDC token = 0 hits in fresh copy
- The 2 hardcoded dev-secret fallbacks in src/lib/auth.ts + src/middleware.ts are correctly copied (Phase 0.4 fixes them)

**Fallback if history preservation is required** (NOT recommended — adds complexity for no benefit):
```bash
# Requires: pip install git-filter-repo --break-system-packages  (PEP 668 blocks normal pip)
cd /tmp/pinehills-scrub  # copy of the original
git filter-repo --invert-paths \
  --path .env --path .env.local --path db/custom.db \
  --path .zscripts --path .agents --path .claude --path skills-lock.json \
  --path tool-results --path upload --path download --path tests \
  --path next-env.d.ts --path tsconfig.tsbuildinfo \
  --path dev-run.log --path start-run.log --path start-run2.log --path start-run3.log \
  --path dev.log --path server.log --path Caddyfile --path start-dev.sh \
  --force
```

### 0.4 Fail-loud AUTH_SECRET (remove dev fallback)

**File**: `src/lib/auth.ts` + `src/middleware.ts`

Current (both files):
```ts
function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    return new TextEncoder().encode("pine-hills-dev-secret-do-not-use-in-production-min-32-chars!!");
  }
  return new TextEncoder().encode(secret);
}
```

New (both files):
```ts
function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET env var is required (min 32 chars). Set it in the deployment environment.");
  }
  return new TextEncoder().encode(secret);
}
```

**Generate the production secret** (run once, store in CF dashboard + GH secret):
```bash
openssl rand -base64 48
```

### 0.5 Fix .gitignore (prevent re-commit)

Append to `.gitignore` (already has most; ensure these are present and NOT already tracked):
```
# secrets & local state
.env
.env.local
.env.*.local

# local db
/db/*.db
/db/*.db-journal

# next
next-env.d.ts

# logs
*.log
dev.log
server.log

# dev tooling
/.zscripts/
/.agents/
/.claude/
/skills/
skills-lock.json
/tool-results/
/upload/
/download/
/tests/
/.vercel
```

### 0.6 Demo accounts (depends on user input #4)

**If PURGE**: delete the 3 upserts in `prisma/seed.ts` (lines ~14-80) and re-seed. Also remove the credentials from `worklog.md` (the project's own) before any push.

**If KEEP**: change the passwords in `prisma/seed.ts` to fresh random ones, print once, then NEVER commit them. Document in a separate `CREDENTIALS.local.md` (gitignored).

---

## PHASE 1 — DB + deploy target (depends on user input #2)

### Option A: Cloudflare D1 (sqlite) — RECOMMENDED for CF

**VERIFIED D1-COMPATIBLE** (Task 4 audit): the schema uses ZERO postgres-only features. No `@db.*` types, no `Json` fields, no array fields (`String[]`), no `enum` blocks (all use `String` with comments). Only sqlite-supported primitives (`String`, `Int`, `Float`, `Boolean`, `DateTime`) + `@default(now())`/`@default(cuid())` which both work on sqlite. Migration is a 2-line change.

**Step A.1** — schema.prisma:
```prisma
generator client {
  provider = "prisma-client-js"
  previewFeatures = ["driverAdapters"]
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")  // local: "file:./db/custom.db"
}
```
Note: sqlite doesn't support `@db.*` types, arrays, or `Json` — schema uses only `String/Int/Float/Boolean/DateTime` so it's clean. No model changes needed.

**Step A.2** — `src/lib/db.ts`:
```ts
import { PrismaClient } from '@prisma/client'
import { PrismaD1 } from '@prisma/adapter-d1'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

function createPrisma() {
  // On Cloudflare Workers, the D1 binding is available as env.DB
  // In dev (Node), fall back to a regular SQLite connection
  const d1 = (process.env as any).DB  // CF Workers binding
  if (d1) {
    return new PrismaClient({ adapter: new PrismaD1(d1) })
  }
  return new PrismaClient()  // local dev via DATABASE_URL=file:./db/custom.db
}

export const db = globalForPrisma.prisma ?? createPrisma()
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
```

**Step A.3** — install adapter:
```bash
bun add @prisma/adapter-d1
```

**Step A.4** — create D1 + push schema (SQL generation VERIFIED working in Task 6):
```bash
bunx wrangler d1 create pine-hills-db
# put returned database_id into wrangler.jsonc

# Generate SQLite-compatible SQL from schema (VERIFIED — produces valid D1 SQL)
bunx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script > prisma/migrations/init.sql
# Output verified: TEXT PRIMARY KEY, BOOLEAN DEFAULT true, INTEGER DEFAULT 0, DATETIME DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY ... ON DELETE CASCADE — all sqlite-native

# Apply to D1 (remote)
bunx wrangler d1 execute pine-hills-db --remote --file=./prisma/migrations/init.sql
# Apply to D1 (local for dev)
bunx wrangler d1 execute pine-hills-db --local --file=./prisma/migrations/init.sql

# Seed (VERIFIED — seed.ts works UNCHANGED against sqlite, Task 8):
# For LOCAL dev (D1 local adapter via wrangler --local):
bunx tsx prisma/seed.ts  # runs directly, no adaptation needed. Verified: prints "✅ Seed complete" with all 3 accounts.
# For REMOTE D1: generate SQL from the local sqlite, then apply remotely:
#   bunx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script > prisma/migrations/init.sql
#   bunx wrangler d1 execute pine-hills-db --remote --file=./prisma/migrations/init.sql
#   (seed data: either export from local sqlite as INSERT statements, OR run seed.ts in a CF Pages function once)
```

### Option B: Neon Postgres on Cloudflare (Hyperdrive)

**Step B.1** — schema.prisma stays `postgresql`.
**Step B.2** — `src/lib/db.ts`:
```ts
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

function createPrisma() {
  const conn = (process.env as any).HYPERDRIVE?.connectionString ?? process.env.DATABASE_URL
  const pool = new Pool({ connectionString: conn })
  return new PrismaClient({ adapter: new PrismaPg(pool) })
}

export const db = globalForPrisma.prisma ?? createPrisma()
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db
```
**Step B.3** — `bun add @prisma/adapter-pg pg`, add `HYPERDRIVE` binding to wrangler.jsonc, drop the `d1_databases` block.
**Step B.4** — `bunx prisma db push` against the rotated Neon URL.

### Option C: Vercel + Neon (drop CF)
- Delete `wrangler.jsonc`, `DEPLOY.md` (or rewrite for Vercel).
- Keep `postgresql` schema + existing `db.ts`.
- Add `@prisma/adapter-pg` only if moving to serverless functions (Vercel recommends it for connection pooling).

---

## PHASE 2 — Cloudflare OpenNext wiring

### 2.1 Install
```bash
bun add -d @opennextjs/cloudflare wrangler
bun remove z-ai-web-dev-sdk  # unused dependency (confirmed: 0 imports)
```

### 2.2 Create `open-next.config.ts` (root)
```ts
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import { incrementals } from "@opennextjs/cloudflare/overrides";

export default defineCloudflareConfig({
  incrementalCache: incrementals,
  externalPackages: ["@prisma/adapter-d1", "@prisma/client", "bcryptjs", "jose"],
});
```

### 2.3 Replace package.json scripts
```json
{
  "scripts": {
    "dev": "next dev -p 3000 2>&1 | tee dev.log",
    "build": "next build",
    "build:cf": "opennextjs-cloudflare build",
    "preview:cf": "opennextjs-cloudflare preview",
    "deploy:cf": "opennextjs-cloudflare build && opennextjs-cloudflare deploy",
    "lint": "eslint .",
    "db:push": "prisma db push --accept-data-loss",
    "db:generate": "prisma generate",
    "db:migrate": "prisma migrate dev",
    "db:reset": "prisma migrate reset",
    "db:seed": "bunx tsx prisma/seed.ts"
  }
}
```

### 2.4 Fix `next.config.ts`
```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,  // was false
  // REMOVED: typescript.ignoreBuildErrors = true  (was hiding 4 type errors)
  images: {
    unoptimized: true,  // sharp doesn't run on CF Workers; CF edge cache handles static
  },
  // Cache public pages at the edge
  async headers() {
    return [
      {
        source: "/real-assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/videos/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
```

### 2.5 Fix the 4 type errors (so `ignoreBuildErrors` removal doesn't break build)

**File 1**: `src/app/admissions/page.tsx` line ~227
```tsx
// BEFORE
{s.rows.map(([k, v]) => (
// AFTER
{s.rows.map(([k, v]: readonly [string, string]) => (
```

**File 2**: `src/app/admissions/fee-structure/page.tsx` line ~123
```tsx
// BEFORE
{fee.rows.map(([k, v]) => (
// AFTER
{fee.rows.map(([k, v]: readonly [string, string]) => (
```

**Files 3+4**: `examples/websocket/frontend.tsx` + `server.ts` — exclude from tsconfig:
```jsonc
// tsconfig.json — add to "exclude"
"exclude": ["node_modules", ".next", "out", "build", "examples/**"]
```

### 2.6 Configure prisma seed runner
Add to `package.json` (so `prisma db push` auto-seeds):
```json
{
  "prisma": {
    "seed": "bunx tsx prisma/seed.ts"
  }
}
```

---

## PHASE 3 — Performance / CMS speed (NO UI change)

### 3.1 `src/lib/db.ts` — remove prod query logging
```ts
// BEFORE
new PrismaClient({ log: ['query'] })
// AFTER
new PrismaClient({ log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'] })
```

### 3.2 Caching strategy — CORRECTED (auth-gated pages CANNOT use ISR)

**Security rule**: ISR caches the rendered HTML. Auth-gated pages render user-specific data (student names, fee records, application pipelines). If you ISR an admin/portal page, Next caches the HTML for ONE user's session and may serve it to ANOTHER user with the same role = **data leak**. Therefore ALL admin + portal pages MUST stay `force-dynamic`.

Actual force-dynamic count (verified by grep): **19 files** — 9 admin + 8 portal + 1 public (/recognition) + 1 API route (/api/portal/me, correct).

| Page group | Count | Current | New | Reason |
|---|---|---|---|---|
| `/admin/*` (all 9) | 9 | `force-dynamic` | **keep `force-dynamic`** | Auth-gated + user-specific. ISR = cross-user data leak. |
| `/portal/*` (all 8) | 8 | `force-dynamic` | **keep `force-dynamic`** | Auth-gated + user-specific. ISR = cross-user data leak. |
| `/api/portal/me` | 1 | `force-dynamic` | **keep `force-dynamic`** | Returns the logged-in user's data. Must never cache. |
| `/recognition` (PUBLIC) | 1 | `force-dynamic` | **`revalidate = 60`** | Public DB-driven page, content rarely changes. Safe to ISR. |
| Homepage `/` | 1 | (client component) | **`revalidate = 300`** after Phase 3.3 split | Public marketing content; campaign island hydrates client-side. |

**Real CMS speed wins** (the force-dynamic removal was over-counted in v1; the actual wins are):
1. Remove `log: ['query']` in production (Phase 3.1) — pure overhead on every request.
2. Homepage server-shell split (Phase 3.3) — the single biggest edge-cache win.
3. `/recognition` → ISR 60s — one public page.
4. `Cache-Control` headers on `/real-assets/*` + `/videos/*` (Phase 2.4) — static asset caching.
5. `/api/campaign` GET → `s-maxage=60, stale-while-revalidate=300` (Phase 4.4) — public API caching.
6. KV-backed rate limiter (Phase 3.4) — correctness, not speed, but removes isolate-reset bug.
7. Prisma connection pooling via Hyperdrive (Option B) or D1 native pooling (Option A) — reduces DB round-trip latency.

### 3.3 Homepage — split client island (no visual change)
The problem: `src/app/page.tsx` is `"use client"` top-to-bottom because of `useCampaign`. The 90% static marketing content is forced dynamic.

**Approach** (preserves all visuals):
1. Rename current `page.tsx` → `src/components/site/home-content.tsx` (keep `"use client"`, keep all JSX).
2. New `src/app/page.tsx` = server component that:
   - Imports `HomeContent` (the client island).
   - Renders `<HomeContent />`.
   - Sets `export const revalidate = 300` (5 min ISR) — the page shell can be cached; the client island hydrates `useCampaign` from `/api/campaign` at runtime.
3. The campaign banner will still update live (client-side fetch), but the homepage HTML shell gets cached at the edge. **Zero visual change.**

### 3.4 Rate limiter — CF KV backed (only if Option A or B)
Replace `src/lib/rate-limit.ts` in-memory Map with a Cloudflare KV namespace:
```ts
// wrangler.jsonc add:
// "kv_namespaces": [{ "binding": "RATELIMIT", "id": "<create-with: wrangler kv namespace create RATELIMIT>" }]

export async function rateLimit(key: string, env: { RATELIMIT: KVNamespace }, opts?: {...}): Promise<RateLimitResult> {
  const now = Date.now()
  const windowMs = (opts?.windowSec ?? 60) * 1000
  const record = await env.RATELIMIT.get(key, "json") as { hits: number[]; blockedUntil?: number } | null
  // ... same sliding-window logic, but persisted to KV
}
```
Note: KV is eventually-consistent (60s), so for strict per-IP limits use a Durable Object. For a school site, KV is fine.

### 3.5 Cache headers — already added in Phase 2.4 `headers()` block.

### 3.6 Move videos to R2 (if user input #5 = R2)
```bash
bunx wrangler r2 bucket create pine-hills-media
# upload 5 videos
for f in hero-medical hospital-ward lab-student nurse-care nurse-team; do
  bunx wrangler r2 object put pine-hills-media/$f.mp4 --file public/videos/$f.mp4
done
```
Then in code, replace `src="/videos/hero-medical.mp4"` with `src="https://pub-<hash>.r2.dev/hero-medical.mp4"` (or a CF Worker proxy). **No UI change** — just the URL source.

---

## PHASE 4 — CF-native replacements

### 4.1 Remove sandbox-only gateway
```bash
rm Caddyfile
rm -rf mini-services  # only contains .gitkeep
# examples/websocket/ — keep as reference but exclude from build (done in 2.5)
```

### 4.2 bcryptjs — lower cost (simplest) OR swap to PBKDF2 (best)
**Simplest**: `prisma/seed.ts` + `src/lib/auth.ts` → change `bcrypt.hash(plain, 12)` to `bcrypt.hash(plain, 10)`. Halves CPU time. Still safe (OWASP min is 10).
**Best** (Web Crypto, native on Workers):
```ts
// src/lib/auth.ts — replace bcrypt with PBKDF2
import { pbkdf2Verify, pbkdf2Hash } from "./pbkdf2"  // new file using globalThis.crypto.subtle
```
Requires re-hashing all existing passwords (seed re-run). Only do if user wants max CF performance.

### 4.3 Add rate limiting to the 4 unprotected public routes
Files: `src/app/api/apply/route.ts`, `src/app/api/contact/route.ts`, `src/app/api/newsletter/route.ts`, `src/app/api/careers/route.ts`

Add at top of each `POST`:
```ts
import { rateLimit, clientIp } from "@/lib/rate-limit";
// ...
const ip = clientIp(req);
const rl = rateLimit(`apply:${ip}`, { limit: 5, windowSec: 3600, blockSec: 7200 });  // 5 apps/hour/IP
if (!rl.allowed) {
  return NextResponse.json({ error: `Too many submissions. Try again in ${Math.ceil(rl.retryAfterSec / 60)} min.` }, { status: 429 });
}
```
Suggested limits: apply 5/hr, contact 10/hr, newsletter 5/hr, careers 5/hr.

### 4.4 Add `Cache-Control` to `/api/campaign` GET (public, changes rarely)
```ts
// src/app/api/campaign/route.ts
return NextResponse.json({ ... }, {
  headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" }
});
```

---

## PHASE 5 — Repo hygiene + lint re-enable

### 5.1 (Already done in Phase 0.3 — junk removed from history)

### 5.2 Re-enable lint rules (gradually, warn-level first)
`eslint.config.mjs` — change these from `"off"` to `"warn"`:
```js
"@typescript-eslint/no-unused-vars": "warn",  // was off
"no-unused-vars": "warn",  // was off
"no-unreachable": "warn",  // was off
"no-undef": "warn",  // was off (will catch typos)
"prefer-const": "warn",  // was off
"no-console": ["warn", { allow: ["warn", "error"] }],  // was off
```
Keep `"off"` for: `no-explicit-any`, `no-non-null-assertion`, `react-hooks/exhaustive-deps` (these are noisy on this codebase). Run `bun run lint`, fix warnings in batches.

### 5.3 Write a real README.md
Replace the empty/nonexistent README with:
- Project overview (4 products)
- Local dev setup (`bun install`, `bun run db:push`, `bun run dev`)
- Env vars needed (`DATABASE_URL`, `AUTH_SECRET`)
- Deploy to CF (`bun run deploy:cf`)
- Credentials note (point to a gitignored `CREDENTIALS.local.md`)

### 5.4 GitHub Actions CI (optional)
`.github/workflows/lint.yml`:
```yaml
name: Lint
on: [pull_request]
jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: oven-sh/setup-bun@v1
      - run: bun install --frozen-lockfile
      - run: bun run lint
```

---

## EXECUTION ORDER (when user confirms)

```
0.1-0.2 (user rotates secrets) ──┐
0.3 (history scrub)             │
0.4 (fail-loud AUTH_SECRET)     ├──► create private GitHub repo ──► push scrubbed tree
0.5 (fix .gitignore)            │
0.6 (demo accounts decision)    ┘
                                    │
                                    ▼
1 (DB decision implementation) ──► 2 (OpenNext wiring + 4 type fixes) ──► 3 (CMS speed)
                                                                                │
                                                                                ▼
                                                          4 (CF-native: rate limit, bcrypt, R2) ──► 5 (lint + README + CI)
```

Each phase commits separately with meaningful messages. All phases preserve UI/UX/theme/colors (verified against the design-spec boundary report in worklog.md Task 2-a).
