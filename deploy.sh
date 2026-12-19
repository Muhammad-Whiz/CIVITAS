#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────
# DEPLOY BOTH SITES — one command each, once Vercel auth exists.
#
#   vercel login                       (or: export VERCEL_TOKEN=…)
#   ./deploy.sh whiz                   → muhammadwhiz (portfolio)
#   ./deploy.sh humaneos               → humaneos (Humanity OS site)
#
# The scripts assume the Vercel project names below; adjust if your
# dashboard names differ. First run of each also needs:
#   vercel link --project <name>       (from this directory / humaneos-site)
# ─────────────────────────────────────────────────────────────────────
set -euo pipefail

TARGET="${1:-}"
ROOT="$(cd "$(dirname "$0")" && pwd)"

case "$TARGET" in
  whiz)
    cd "$ROOT"
    PROJECT="${VERCEL_PROJECT_WHIZ:-muhammadwhiz}"
    ;;
  humaneos)
    cd "$ROOT/humaneos-site"
    PROJECT="${VERCEL_PROJECT_HUMANEOS:-humaneos}"
    ;;
  *)
    echo "usage: ./deploy.sh [whiz|humaneos]" >&2
    exit 1
    ;;
esac

if [ -n "${VERCEL_TOKEN:-}" ]; then
  AUTH=(--token "$VERCEL_TOKEN")
else
  AUTH=()
fi

echo "── deploying ${TARGET} → project ${PROJECT} ─────────────────"
if [ ! -f ".vercel/project.json" ]; then
  bunx vercel link --project "$PROJECT" --yes "${AUTH[@]+"${AUTH[@]}"}"
fi
bunx vercel deploy --prod --yes "${AUTH[@]+"${AUTH[@]}"}"
echo "── done ─────────────────────────────────────────────────────"
