#!/bin/bash
# ============================================================
# PineHills INAHS — one-command production deploy to Cloudflare
# Usage:  ./scripts/deploy.sh
# Requires CLOUDFLARE_API_TOKEN in .env (already configured).
# ============================================================
set -e
cd "$(dirname "$0")/.."

if [ -f .env ]; then
  export CLOUDFLARE_API_TOKEN=$(grep '^CLOUDFLARE_API_TOKEN' .env | cut -d'"' -f2)
fi
: "${CLOUDFLARE_API_TOKEN:?CLOUDFLARE_API_TOKEN missing in .env}"

export NODE_OPTIONS="--max-old-space-size=2816"
export NEXT_TELEMETRY_DISABLED=1

echo "[1/4] Building Next.js + OpenNext bundle…"
bunx opennextjs-cloudflare build
echo "[2/4] Stripping unused Prisma engines…"
./scripts/strip-prisma-engines.sh
echo "[3/4] Deploying Worker pine-hills-inahs…"
bunx opennextjs-cloudflare deploy
echo "[4/4] Done. Live at https://pinehills.edu.pk"
