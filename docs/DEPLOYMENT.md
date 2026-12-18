# Deployment & Shared Database — one honest runbook

Two sites, one program, one shared Turso database.

| Site | Domain | Directory | Vercel project |
|---|---|---|---|
| MuhammadWhiz portfolio | https://muhammadwhiz.vercel.app | repo root | `muhammadwhiz` (adjust to your dashboard name) |
| Humanity OS public site | https://humaneos.vercel.app | `humaneos-site/` | `humaneos` |

Both are plain Next.js 16 builds — Vercel-verified (`✓ Ready`) from this tree.

## 0. One-time: Vercel auth (this sandbox was reset; credentials live only with you)

```bash
vercel login                 # browser flow
# or non-interactive:
export VERCEL_TOKEN=…        # vercel.com → Account Settings → Tokens
```

## 1. One-time: create the shared Turso database

```bash
curl -sSf https://get.tur.so/install.sh | bash     # install Turso CLI
turso auth signup                                  # or: turso auth login
turso db create humanity-os-shared --location nrt  # nrt ≈ Mumbai, near Karachi
turso db show humanity-os-shared --url             # → libsql://… (this is TURSO_DATABASE_URL)
turso db tokens create humanity-os-shared          # → this is TURSO_AUTH_TOKEN
```

## 2. One-time: initialise schema + the honest baseline changelog

```bash
TURSO_DATABASE_URL='libsql://…' TURSO_AUTH_TOKEN='…' bun scripts/turso-init.ts     # portfolio copy
cd humaneos-site && TURSO_DATABASE_URL='libsql://…' TURSO_AUTH_TOKEN='…' bun run turso:init
```
(Idempotent — safe to run from both copies; tables + 5 baseline `status_events`.)

## 3. Set the SAME two env vars on BOTH Vercel projects

Project → Settings → Environment Variables (Production + Preview):

```
TURSO_DATABASE_URL   = libsql://humanity-os-shared-<your-org>.turso.io
TURSO_AUTH_TOKEN     = <the token from step 1>
```

Without them, the sites still build and serve — forms/changelog fall back to a local
libSQL file (ephemeral on serverless). With them, both sites share ONE database:
- `messages` — contact enquiries from both sites (`source` = `muhammadwhiz` | `humanity-os`)
- `signups` — Humanity OS early-access registrations
- `status_events` — the honest R&D changelog rendered on both sites

## 4. Deploy

```bash
./deploy.sh whiz        # portfolio → muhammadwhiz.vercel.app
./deploy.sh humaneos    # humaneos → humaneos.vercel.app
```

## Verified in this tree

- `bunx tsc --noEmit` → 0 errors on both projects
- `bun run lint` → 0 errors (portfolio)
- Vercel build: `✓ Ready` for both (`vercel deploy --temporary` build proof, 2026-11-15)
- Browser QA: homepage/work/case/contact/about flows + humaneos home/roadmap/access/contact
  all exercised with agent-browser; form POSTs persisted into the shared schema locally.

## Honest-status guardrails (unchanged, enforced)

- Humanity OS is presented as RESEARCH & DEVELOPMENT / COMING SOON — everywhere.
- No fake dashboards, no fabricated statistics, no invented partnerships or testimonials.
- The 380-task roadmap renders every task as planned; no task is claimed done.
