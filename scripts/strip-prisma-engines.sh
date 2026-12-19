#!/bin/bash
# Strip unused Prisma WASM engines from the OpenNext bundle.
# We only use SQLite (via D1), so postgres/mysql/sqlserver/cockroachdb engines
# are dead weight (~22MB) that bloats the Worker bundle and causes cold-start
# memory spikes that exceed Cloudflare's 128MB limit.
set -e
ENGINES_DIR=".open-next/server-functions/default/node_modules/@prisma/client/runtime"
if [ ! -d "$ENGINES_DIR" ]; then
  echo "[strip-prisma] no Prisma runtime dir found, skipping"
  exit 0
fi
echo "[strip-prisma] before:"
du -sh "$ENGINES_DIR" 2>&1
# Remove every WASM engine EXCEPT sqlite — both .js and .mjs variants
for engine in postgresql mysql sqlserver cockroachdb mongodb; do
  for ext in js mjs; do
    for f in query_engine_bg.${engine}.wasm-base64.${ext} \
             query_engine_bg.${engine}.wasm \
             query_compiler_bg.${engine}.wasm-base64.${ext} \
             query_compiler_bg.${engine}.wasm \
             query_engine_bg.${engine}.${ext} \
             query_compiler_bg.${engine}.${ext}; do
      [ -f "$ENGINES_DIR/$f" ] && rm -f "$ENGINES_DIR/$f" && echo "  removed $f"
    done
  done
done
echo "[strip-prisma] after:"
du -sh "$ENGINES_DIR" 2>&1
echo "[strip-prisma] done"
