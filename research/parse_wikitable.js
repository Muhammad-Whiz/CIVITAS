// Usage: node parse_wikitable.js <file> <startLine> [endLine] -> emits JSON rows
const fs=require('fs');
const [file,startS,endS]=process.argv.slice(2);
const lines=fs.readFileSync(file,'utf8').split('\n');
const start=parseInt(startS)||0;
const end=parseInt(endS)||lines.length;
const out=[];
let row=null;
for(let i=start;i<end;i++){
  const l=lines[i];
  const t=l.trim();
  if(t==='|}'){ if(row){out.push(row);row=null;} break; }
  if(t==='|-'){ if(row){out.push(row);row=null;} continue; }
  if(/^!\s/.test(t)||t.startsWith('!')){ // header
    if(row){out.push(row);row=null;}
    continue;
  }
  if(t.startsWith('|')){
    let body=t.slice(1);
    if(t==='|') body='';
    // split on || but not inside links/templates: simple heuristic
    const cells=splitCells(body);
    if(row===null) row=cells.map(c=>clean(c));
    else cells.forEach((c,ci)=>{ if(row[ci]===undefined||row[ci]==='') row[ci]=clean(c); });
  }
}
if(row)out.push(row);
function splitCells(s){
  const parts=[];let cur='';let depth=0;
  for(let i=0;i<s.length;i++){
    const two=s.slice(i,i+2);
    if(two==='[['||two==='{{'||two==='('&&false){depth++;}
    if(two===']]'||two==='}}'){depth=Math.max(0,depth-1);}
    if(two==='||'&&depth===0){parts.push(cur);cur='';i++;continue;}
    if(s[i]==='|'&&depth===0&&s[i-1]!=='|'&&s[i+1]!=='|'){ // single | separator inside row after cell content? wikitable rows use || or new | lines
      // careful: single | also separates attrs; skip leading part if cur empty
      if(cur.trim()==='' ) {continue;} // attribute part
      parts.push(cur);cur='';continue;
    }
    cur+=s[i];
  }
  parts.push(cur);
  return parts;
}
function clean(c){
  c=c.replace(/<ref[^>]*\/>/g,'').replace(/<ref[^>]*>[\s\S]*?<\/ref>/g,'');
  c=c.replace(/\[\[(?:[^\]|]*\|)?([^\]|]*)\]\]/g,'$1');
  c=c.replace(/\{\{[^}]*\}\}/g,'');
  c=c.replace(/'''?/g,'');
  c=c.replace(/<[^>]+>/g,'');
  return c.trim();
}
console.log(JSON.stringify(out,null,1));
