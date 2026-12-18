#!/bin/bash
# CIVITAS cycle-2: whole-Pakistan villages + tehsils fetch, patient retry on Wikimedia errors.
set -u
UA="CIVITAS-Research/1.0 (public-interest data project; contact via github.com/Muhammad-Whiz/CIVITAS)"
cd /home/z/my-project/tools/civitas

fetch_one () { # $1=basename  $2=max_tries
  local name="$1" tries="$2" i=1
  while [ $i -le "$tries" ]; do
    encoded=$(python3 -c "import urllib.parse; print(urllib.parse.quote(open('sparql-${name}.txt').read()))")
    curl -s --max-time 180 -A "$UA" -H "Accept: application/sparql-results+json" \
      "https://query.wikidata.org/sparql?query=${encoded}&format=json" -o "wikidata_${name}.json"
    if python3 -c "
import json,sys
try:
    d=json.load(open('wikidata_${name}.json'))
    n=len(d['results']['bindings']); print('${name} rows:', n); sys.exit(0)
except Exception:
    sys.exit(1)
"; then return 0; fi
    echo "${name} attempt $i failed (wikimedia error page), backing off..."
    sleep $((i*20))
    i=$((i+1))
  done
  echo "${name} FAILED after $tries attempts"; return 1
}

fetch_one villages-pk 4 && sleep 25 && fetch_one tehsils-pk 4
