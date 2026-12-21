#!/bin/bash
# CIVITAS cycle 4 — PHASE A (curl): fetch Wikipedia "Populated places in <D> District"
# category members (coords + pageprops) for GB+AJK+KP districts. One JSON file per
# category under /tmp/c4-raw/ — resume-able (existing files skipped).
# Rate-limit aware: 7s spacing, retry with backoff, missing files retried next run.
set -u
UA="CIVITAS/1.0 (contact: research@example.org)"
OUTDIR="/tmp/c4-raw"
mkdir -p "$OUTDIR"

DISTRICTS=(
  "Skardu" "Shigar" "Kharmang" "Ghanche" "Roundu" "Astore" "Diamer" "Darel" "Tangir"
  "Ghizer" "Gilgit" "Hunza" "Nagar" "Gupis-Yasin"
  "Bhimber" "Kotli" "Mirpur" "Hattian Bala" "Muzaffarabad" "Neelum" "Bagh" "Haveli" "Poonch" "Sudhnoti"
  "Peshawar" "Mardan" "Swabi" "Nowshera" "Chitral" "Upper Chitral" "Lower Chitral" "Swat" "Shangla"
  "Buner" "Malakand" "Lower Dir" "Upper Dir" "Bajaur" "Khyber" "Mohmand" "Kurram" "Orakzai"
  "Kohat" "Karak" "Hangu" "Tank" "Bannu" "Lakki Marwat" "Dera Ismail Khan" "Abbottabad" "Mansehra"
  "Haripur" "Battagram" "Torghar" "Kohistan" "Upper Kohistan" "Lower Kohistan" "Kolai Palas" "Palas"
)

fetched=0; skipped=0; missed=0
for D in "${DISTRICTS[@]}"; do
  SAFE=$(echo "$D" | tr ' ' '_')
  F="$OUTDIR/$SAFE.json"
  if [ -s "$F" ]; then skipped=$((skipped+1)); continue; fi
  CAT="Category:Populated places in ${D} District"
  ENC=$(python3 -c "import urllib.parse,sys; print(urllib.parse.quote(sys.argv[1]))" "$CAT")
  URL="https://en.wikipedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=${ENC}&gcmtype=page&gcmlimit=500&prop=coordinates%7Cpageprops&coprimary=all&format=json"
  ok=0
  for attempt in 1 2; do
    BODY=$(curl -s --max-time 60 -A "$UA" "$URL")
    if echo "$BODY" | head -c 1 | grep -q '{'; then
      if echo "$BODY" | python3 -c "import json,sys; d=json.load(sys.stdin); sys.exit(0 if 'query' in d or 'batchcomplete' in d else 1)" 2>/dev/null; then
        printf '%s' "$BODY" > "$F"
        N=$(python3 -c "import json; d=json.load(open('$F')); print(len(d.get('query',{}).get('pages',{})))" 2>/dev/null || echo 0)
        echo "OK   $D -> $N pages"
        fetched=$((fetched+1)); ok=1
        break
      fi
    fi
    sleep $((attempt*12))
  done
  if [ "$ok" -eq 0 ]; then echo "MISS $D"; missed=$((missed+1)); fi
  sleep 7
done
echo "SUMMARY fetched=$fetched skipped=$skipped missed=$missed"
