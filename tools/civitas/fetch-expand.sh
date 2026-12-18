#!/bin/bash
# CIVITAS cycle-2 settlement expansion: region-scoped Wikidata SPARQL fetches.
set -u
UA="CIVITAS-Research/1.0 (public-interest data project; contact via github.com/Muhammad-Whiz/CIVITAS)"
cd /home/z/my-project/tools/civitas
for r in kp gb ajk; do
  q=$(python3 - "$r" <<'EOF'
import sys, urllib.parse
open(f"sparql-expand-{sys.argv[1]}.txt").read()
EOF
)
  # python heredoc above only reads; do encoding here instead
  encoded=$(python3 -c "import urllib.parse,sys; print(urllib.parse.quote(open('sparql-expand-$r.txt').read()))")
  echo "== fetching $r =="
  curl -s --max-time 120 -A "$UA" \
    -H "Accept: application/sparql-results+json" \
    "https://query.wikidata.org/sparql?query=${encoded}&format=json" \
    -o "wikidata_expand_${r}.json"
  python3 -c "
import json
d = json.load(open('wikidata_expand_${r}.json'))
b = d['results']['bindings']
print('$r rows:', len(b))
"
  sleep 3
done
