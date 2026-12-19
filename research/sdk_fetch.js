// Fetch arbitrary pages via z-ai-web-dev-sdk page_reader; cache raw text.
const fs=require('fs');
const ZAI=require('z-ai-web-dev-sdk').default;
(async()=>{
  const url=process.argv[2];
  const out=process.argv[3];
  const zai=await ZAI.create();
  const r=await zai.functions.invoke('page_reader',{url});
  const d=r&&r.data||r;
  let html=d.html||'';
  const txt=html.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,'\n').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n').trim();
  fs.writeFileSync(out, `URL: ${d.url||url}\nTITLE: ${d.title||''}\n-----\n`+txt);
  console.log('OK', d.title||url, txt.length+' chars -> '+out);
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
