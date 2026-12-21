#!/bin/bash
# CIVITAS cycle 4 — population top-up: wbgetentities P1082 for cycle-4 rows with
# null population. 50 QIDs per call, 5s spacing, merged map saved to /tmp/c4-pops.json.
set -u
UA="CIVITAS/1.0 (contact: research@example.org)"
cd /home/z/my-project
rm -f /tmp/c4chunk_* /tmp/c4-pops.json /tmp/c4-pop-chunk.json
echo '{}' > /tmp/c4-pops.json

node -e '
const fs=require("fs");
const r=JSON.parse(fs.readFileSync("public/data/cities.json","utf8"));
const ids=r.slice(248).filter(x=>x.population===null&&x.id&&x.id.startsWith("Q")).map(x=>x.id);
console.error("QIDs to query:", ids.length);
for (let i=0;i<ids.length;i+=50) fs.writeFileSync(`/tmp/c4chunk_${String(i/50).padStart(2,"0")}`, ids.slice(i,i+50).join(" "));
'

for F in /tmp/c4chunk_*; do
  [ -e "$F" ] || continue
  IDS=$(tr ' ' '|' < "$F")
  ENC=$(python3 -c "import urllib.parse,sys; print(urllib.parse.quote(sys.argv[1]))" "$IDS")
  BODY=$(curl -s --max-time 60 -A "$UA" "https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${ENC}&props=claims&languages=en&format=json")
  printf '%s' "$BODY" > /tmp/c4-pop-raw.json
  python3 -c "
import json
try:
    d=json.load(open('/tmp/c4-pop-raw.json'))
except Exception:
    print('chunk parse fail'); d={}
ents=d.get('entities',{})
out={}
for id,ent in ents.items():
    best=None
    for cl in ent.get('claims',{}).get('P1082',[]):
        v=cl.get('mainsnak',{}).get('datavalue',{}).get('value',{}).get('amount')
        if v is None: continue
        try: n=int(str(v).replace('+',''))
        except ValueError: continue
        t=cl.get('qualifiers',{}).get('P585',[{}])[0].get('datavalue',{}).get('value',{}).get('time','') or ''
        y=int(''.join(ch for ch in t if ch.isdigit())[:4] or 0)
        if best is None or y>=best[1]: best=(n,y)
    if best: out[id]={'pop':best[0],'year':best[1] or None}
json.dump(out, open('/tmp/c4-pop-chunk.json','w'))
"
  node -e '
const fs=require("fs");
const map=JSON.parse(fs.readFileSync("/tmp/c4-pops.json","utf8"));
const chunk=JSON.parse(fs.readFileSync("/tmp/c4-pop-chunk.json","utf8"));
for (const [k,v] of Object.entries(chunk)) map[k]=v;
fs.writeFileSync("/tmp/c4-pops.json", JSON.stringify(map));
console.log("chunk merged:", Object.keys(chunk).length, "| total:", Object.keys(map).length);
'
  rm -f "$F"
  sleep 5
done
