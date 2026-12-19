# Humanity OS — Deployment Guide

**Updated 2026-11-16.** The real runbook, matching `docs/DEPLOYMENT.md` and `deploy.sh` in this tree. Two sites, one program, one shared Turso database.

| Site | Domain | Directory | Vercel project |
|---|---|---|---|
| MuhammadWhiz portfolio | https://muhammadwhiz.vercel.app | repo root | `muhammadwhiz` |
| Humanity OS public site | https://humaneos.vercel.app | `humaneos-site/` | `humaneos` |

## CURRENT BLOCKER (read first)

As of 2026-11-16:

- **No Vercel auth exists in this sandbox.** `vercel whoami` → Logged out; no `VERCEL_TOKEN` is set. Steps 1 and 5 below cannot be executed from here until the owner runs `vercel login` or exports `VERCEL_TOKEN`.
- **No Turso auth exists.** The Turso CLI is logged out; the production database (`turso db create`) and seeding (`bun run turso:init`) are **pending credentials** and have never been run.
- **Production serves the previous build.** https://humaneos.vercel.app currently serves the OLD 7-route build (no feeds, no sandbox, no audience pages; `/demo` and `/app` are from the old build). The current 22-route build is build-proven (`vercel deploy --temporary` build proof) but **not aliased to production**.
- Everything else below is verified-working in this tree: TypeScript 0 errors in both projects, all 22 routes HTTP 200 locally, forms/feeds/sandbox exercised end-to-end against the local libSQL fallback.

## Step 1 — Vercel auth (one-time)

```bash
vercel login                 # browser flow
# or non-interactive:
export VERCEL_TOKEN=…        # vercel.com → Account Settings → Tokens
```

## Step 2 — Create the shared Turso database (one-time)

```bash
curl -sSf https://get.tur.so/install.sh | bash     # install Turso CLI
turso auth signup                                  # or: turso auth login
turso db create humanity-os-shared --location nrt  # nrt ≈ Mumbai, near Karachi
turso db show humanity-os-shared --url             # → libsql://…  = TURSO_DATABASE_URL
turso db tokens create humanity-os-shared          # → TURSO_AUTH_TOKEN
```

## Step 3 — Initialise schema + baseline changelog (one-time, idempotent)

```bash
TURSO_DATABASE_URL='libsql://…' TURSO_AUTH_TOKEN='…' bun scripts/turso-init.ts          # portfolio copy
cd humaneos-site && TURSO_DATABASE_URL='libsql://…' TURSO_AUTH_TOKEN='…' bun run turso:init   # site copy
```

Idempotent — safe to run from both copies; creates the tables (see `planning/DATABASE-SCHEMA.md`) and seeds baseline `status_events`.

## Step 4 — Set the SAME two env vars on BOTH Vercel projects

Project → Settings → Environment Variables (Production + Preview):

```
TURSO_DATABASE_URL   = libsql://humanity-os-shared-<your-org>.turso.io
TURSO_AUTH_TOKEN     = <token from step 2>
```

Apply to **both** `muhammadwhiz` and `humaneos`. Without them the sites still build and serve — forms/changelog fall back to a local libSQL file (ephemeral on serverless, so writes are lost between instances); with them, both sites share one database.

## Step 5 — Deploy

```bash
./deploy.sh whiz        # portfolio → muhammadwhiz.vercel.app
./deploy.sh humaneos    # humaneos → humaneos.vercel.app
```

`deploy.sh` auto-links on first run (`vercel link --project <name>`) and honors `VERCEL_TOKEN` for non-interactive use. Project names can be overridden with `VERCEL_PROJECT_WHIZ` / `VERCEL_PROJECT_HUMANEOS`.

## Step 6 — Post-deploy verification checklist (16 steps)

Run every step against the freshly aliased production URLs. Do not skip failures; a failed step is a finding, not a footnote.

| # | Check | Expected |
|---|---|---|
| 1 | `GET https://humaneos.vercel.app/` | HTTP 200 |
| 2 | Core module routes: `/platform`, `/manifesto`, `/security`, `/pricing` | HTTP 200 each |
| 3 | Capability routes: `/field`, `/id`, `/supply`, `/grants`, `/ledger`, `/pulse` | HTTP 200 each |
| 4 | Audience routes: `/for/un-agencies`, `/for/international-ngos`, `/for/grassroots`, `/for/donors` | HTTP 200 each |
| 5 | Workspace + experience routes: `/app`, `/demo`, `/protocol`, `/developers`, `/roadmap` | HTTP 200 each |
| 6 | Intake routes: `/access`, `/contact` + `sitemap.xml`, `robots.txt` | HTTP 200 each |
| 7 | Nav integrity: Platform, Solutions (dropdown), Field App, Security, Protocol; actions Interactive Demo + Launch OS; grouped mobile menu | Renders as specified |
| 8 | `GET /api/health` | `{"ok":true}` |
| 9 | `GET /api/status` | `source = "shared-db"` (not `baseline`), real events returned |
| 10 | `GET /api/feeds` | `usgs` and `eonet` present; health `live` or honestly degraded; `fetchedAt` fresh; 6-row registry present |
| 11 | Contact form E2E (site) | `stored: true`; row in `messages` with `source=humanity-os` |
| 12 | Access form E2E (site) + contact E2E (portfolio) | `stored: true` × 2; rows with `source=humanity-os` / `source=muhammadwhiz` in the same shared DB |
| 13 | Sandbox E2E: run the 13-step walkthrough, then `GET /api/demo?session=sim_…&verify=1` | 13 events appended; `"intact": true`; watermark SIM visible in UI |
| 14 | Negative API checks: `POST /api/contact` with `text/plain` → 415; oversized body → 413; honeypot filled → silent `ok:true` with nothing stored | Contract holds |
| 15 | Browser console sweep across all 22 routes | Zero console errors |
| 16 | Mobile viewport 390 px on `/` and `/demo` | Layout intact, grouped nav functional |

Record results in `planning/IMPLEMENTATION-STATUS.md` (append a dated line; never edit history).

## Rollback

Vercel retains previous deployments per project — redeploy the prior build from the Vercel dashboard (Promote/Rollback) or `vercel deploy --prod` from a matching git ref. Rollback has not been rehearsed yet (roadmap HOS-360, Not started) — treat this section as the plan, not a drill record.

## Known local-development behavior

- No env vars needed locally: `bun run dev` (site: port 3001) uses `db/humaneos-shared.db`; the portfolio uses `db/whiz-shared.db`. Directories are created on demand.
- `/api/status` returns `source: "shared-db-local"` locally and falls back to the 8 bundled baseline milestones only if no DB is reachable at all.
- Feed health reflects the machine's network access — `cached`/`unavailable` locally usually means the sandbox blocked the upstream, which the API reports honestly.
