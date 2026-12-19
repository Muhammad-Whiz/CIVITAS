const fs=require('fs');
const lines=fs.readFileSync('/home/z/my-project/research/cache/2024_Khyber_Pakhtunkhwa_provincial_election.txt','utf8').split('\n');
const rows=[];let cur=[];
for(let i=1038;i<lines.length;i++){
  const t=lines[i].trim();
  if(t==='|}'){if(cur.length)rows.push(cur);break;}
  if(t==='|-'){if(cur.length)rows.push(cur);cur=[];continue;}
  if(t.startsWith('!'))continue;
  if(t.startsWith('|')){
    let body=t.slice(1);
    // split on single | not inside [[ ]] {{ }}
    const segs=[];let c2='';let depth=0;
    for(let k=0;k<body.length;k++){
      const two=body.slice(k,k+2);
      if(two==='[['||two==='{{'){depth++;c2+=two;k++;continue;}
      if(two===']]'||two==='}}'){depth=Math.max(0,depth-1);c2+=two;k++;continue;}
      if(body[k]==='|'&&depth===0){segs.push(c2);c2='';continue;}
      c2+=body[k];
    }
    segs.push(c2);
    let cell=segs[segs.length-1]; // content after any attrs
    cell=clean(cell);
    cur.push(cell);
  }
}
if(cur.length)rows.push(cur);
function clean(c){
  c=c.replace(/<ref[^>]*\/>/g,'').replace(/<ref[^>]*>[\s\S]*?<\/ref>/g,'');
  c=c.replace(/\[\[(?:[^\]|]*\|)?([^\]|]*)\]\]/g,'$1');
  c=c.replace(/\{\{(?:[^}{]|\{[^}]*\})*\}\}/g,'');
  c=c.replace(/'''?/g,'');
  c=c.replace(/<[^>]+>/g,'');
  return c.trim();
}
const out=[];let lastDistrict=null;
for(const cells of rows){
  const idx=cells.findIndex(c=>/^PK-\d+$/.test(c));
  if(idx<0){continue;}
  const pk=cells[idx];
  const district=idx>0?cells.slice(0,idx).find(c=>c&&c!=='+')||lastDistrict:lastDistrict;
  if(district)lastDistrict=district;
  const row={district,pk,name:cells[idx+1]||null,winner:{name:cells[idx+2]||null,party:cells[idx+3]||null,votes:cells[idx+4]||null,pct:cells[idx+5]||null},runner:{name:cells[idx+6]||null,party:cells[idx+7]||null,votes:cells[idx+8]||null,pct:cells[idx+9]||null}};
  out.push(row);
}
fs.writeFileSync('/home/z/my-project/research/cache/pk_results.json',JSON.stringify(out,null,1));
console.log('PK rows:',out.length);
console.log('PKs:',out.map(r=>r.pk).join(','));
