# PINEHILLS INAHS — DEPLOYMENT GUIDE (UPDATED)

Supersedes the deployment notes in `DEPLOY.md` where they overlap. `DEPLOY.md` remains valid for base setup.

## 0. What's new since the last deploy

| System | Migration | New env vars |
|---|---|---|
| Media Library (DB-blob storage) | `prisma/migrations/directive-buildout.sql` | none |
| Seasonal Themes | same file (includes presets seed) | none |
| Student Requests + Notifications | same file | none |
| `/cms` edge guard | code only | none |

## 1. Pre-deploy checklist

```bash
# 1. Apply the additive migration to production D1 (SAFE — additive only)
wrangler d1 export pine-hills-db --remote --output backups/pre-buildout-$(date +%F).sql
wrangler d1 execute pine-hills-db --remote --file=./prisma/migrations/directive-buildout.sql
wrangler d1 execute pine-hills-db --remote --command "SELECT name FROM sqlite_master WHERE name IN ('SeasonalTheme','StudentRequest','Notification','MediaChunk')"
# 2. Verify env secrets exist (Workers → Settings → Variables):
#    AUTH_SECRET (48+ bytes) — REQUIRED, app fails closed without it
# 3. Build + deploy
bun run build:cf   # or: bunx opennextjs-cloudflare build && ./scripts/strip-prisma-engines.sh && bunx opennextjs-cloudflare deploy
```

## 2. Post-deploy verification (10 minutes)

1. `https://pinehills.edu.pk/` — homepage renders, hero = real campus image
2. `https://pinehills.edu.pk/developer` — Muhammad Whiz attribution page
3. Footer shows "Designed & developed by Muhammad Whiz"
4. `https://cms.pinehills.edu.pk/` — login as admin → Media Library → upload a test image → open its `/api/media/...` URL → loads
5. Seasonal Themes → toggle a theme active with today's date window → homepage shows banner → deactivate
6. Student portal → Requests → submit → CMS → Student Requests → approve → student sees notification
7. Check `wrangler tail` for errors

## 3. Rollback

- Worker: Cloudflare dashboard → pine-hills-inahs → Deployments → **Rollback** (instant)
- DB: the migration is additive — rolling back code needs no DB reversal; if truly needed, restore the pre-migration export snapshot.

## 4. DNS (unchanged)

- Root + `www` → Worker custom domain `pinehills.edu.pk`
- `cms.` / `admin.` / `erp.` → same Worker (middleware rewrites to `/cms/*`)
- `school.` → same Worker (rewrites to `/school/*`)
- `/api/*` is shared on all subdomains (middleware excludes it from rewrites)

## 5. Credentials still required (from Muhammad)

1. GitHub fine-grained PAT (repo create + push) → private repo push
2. Cloudflare API token (Workers Scripts Edit + D1 Edit) → apply migration + deploy
3. R2 bucket/token (later) → media blob migration
4. Neon `DATABASE_URL` (later, per directive §8) → authoritative DB migration
5. Google/WhatsApp creds (later) → Integration Centre activation
