// Full-wikitext fetcher for KP NA history research. Usage: node fetch_full.mjs <titleFile|title> ...
import fs from 'fs';
const DIR='/home/z/my-project/research/cache/na_history';
const titles=process.argv.slice(2);
for (const T of titles) {
  const f=DIR+'/'+T.replace(/[ \/]/g,'_')+'.txt';
  if (fs.existsSync(f) && fs.statSync(f).size>500) { console.log('CACHED '+T); continue; }
  try {
    const u='https://en.wikipedia.org/w/api.php?action=parse&format=json&prop=wikitext&redirects=1&page='+encodeURIComponent(T);
    const r=await fetch(u,{headers:{'User-Agent':'CIVITAS-Research/1.0 (contact: research@civitas.local)'}});
    const j=await r.json();
    if(!j.parse){ console.log('NOPARSE '+T+' :: '+JSON.stringify(j).slice(0,120)); continue; }
    fs.writeFileSync(f, j.parse.wikitext['*']);
    console.log('OK '+T+' -> '+j.parse.title+' ('+j.parse.wikitext['*'].length+' chars)');
  } catch(e){ console.log('ERR '+T+' '+e.message); }
  await new Promise(r=>setTimeout(r,250));
}
