#!/bin/bash
T="$1"
curl -s -m 30 -A "CIVITAS-Research/1.0 (contact: research@civitas.local)" "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$T")&srlimit=15&format=json" | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>{const j=JSON.parse(s);j.query.search.forEach(r=>console.log(r.title))})"
