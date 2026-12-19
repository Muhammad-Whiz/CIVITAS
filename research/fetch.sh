#!/bin/bash
# Usage: fetch.sh <PageTitle> [maxchars]
T="$1"
MAX="${2:-0}"
F="/home/z/my-project/research/cache/$(echo "$T" | tr ' /' '__').txt"
if [ -s "$F" ]; then
  echo "CACHED $F ($(wc -c < "$F") bytes)"
  exit 0
fi
curl -s -m 40 -A "CIVITAS-Research/1.0 (contact: research@civitas.local)" "https://en.wikipedia.org/w/api.php?action=parse&page=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$T")&format=json&prop=wikitext&redirects=1" -o /tmp/_w.json
node -e "
const fs=require('fs');
let raw=fs.readFileSync('/tmp/_w.json','utf8');
try{
  const j=JSON.parse(raw);
  if(!j.parse){console.error('NOPARSE '+raw.slice(0,200));process.exit(1);}
  let w=j.parse.wikitext['*'];
  const max=parseInt(process.argv[2]||'0');
  if(max>0) w=w.slice(0,max);
  fs.writeFileSync('$F',w);
  console.log('OK '+j.parse.title+' -> $F ('+w.length+' chars)');
}catch(e){console.error('ERR '+raw.slice(0,200));process.exit(1);}
" "$MAX"
