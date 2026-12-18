#!/bin/bash
# CIVITAS backup & recovery (spec Phase 10) — run via cron; keeps 14 rotating snapshots.
set -e
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
STAMP=$(date -u +%Y%m%d-%H%M%S)
DEST="$ROOT/backups/$STAMP"
mkdir -p "$DEST"
# relational core
[ -f "$ROOT/db/civitas.db" ] && cp "$ROOT/db/civitas.db" "$DEST/civitas.db"
# data registers snapshot
cp -r "$ROOT/public/data" "$DEST/data"
# form45 originals (evidence chain)
[ -d "$ROOT/db/form45-originals" ] && cp -r "$ROOT/db/form45-originals" "$DEST/form45-originals"
# prune to last 14
ls -1dt "$ROOT/backups"/*/ 2>/dev/null | tail -n +15 | xargs -r rm -rf
echo "backup complete -> $DEST"
