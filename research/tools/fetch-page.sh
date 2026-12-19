#!/bin/bash
# fetch-page.sh <Title> <outfile> — curl Wikipedia wikitext with validation+retry
# Keeps request pace: caller is responsible for spacing batches.
TITLE="$1"; OUT="$2"; UA="CIVITAS-Research/1.0 (offline research agent; one-off fetch)"
URL="https://en.wikipedia.org/w/api.php?action=parse&page=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$TITLE")&format=json&prop=wikitext&redirects=1"
for i in 1 2 3 4 5; do
  curl -s -m 60 -A "$UA" "$URL" -o "$OUT"
  # validate: must contain a parse.wikitext
  if node -e "
    const d=JSON.parse(require('fs').readFileSync('$OUT','utf8'));
    if(!d.parse||!d.parse.wikitext) process.exit(1);
  " 2>/dev/null; then
    echo "OK: $TITLE -> $OUT ($(wc -c < "$OUT") bytes)"
    exit 0
  fi
  echo "retry $i for $TITLE (bad/limited response)"; sleep $((10*i))
done
echo "FAIL: $TITLE"; exit 1
