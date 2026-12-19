const fs=require('fs');
const lines=fs.readFileSync('/home/z/my-project/research/cache/List_of_districts_in_Khyber_Pakhtunkhwa.txt','utf8').split('\n');
function clean(c){
  c=c.replace(/<ref[^>]*\/>/g,'').replace(/<ref[^>]*>[\s\S]*?<\/ref>/g,'');
  c=c.replace(/\[\[(?:[^\]|]*\|)?([^\]|]*)\]\]/g,'$1');
  c=c.replace(/\{\{(?:[^}{]|\{[^}]*\})*\}\}/g,'');
  c=c.replace(/'''?/g,'');
  c=c.replace(/<[^>]+>/g,'');
  return c.trim();
}
const DIVS=['Hazara','Malakand','Mardan','Peshawar','Kohat','Bannu','Dera Ismail Khan'];
const rows=[];let cur=[];
for(let i=429;i<lines.length;i++){
  const t=lines[i].trim();
  if(t==='|}'){if(cur.length)rows.push(cur);break;}
  if(t==='|-'){if(cur.length)rows.push(cur);cur=[];continue;}
  if(t.startsWith('!'))continue;
  if(t.startsWith('|')){
    let body=t.slice(1);
    const segs=[];let c2='';let depth=0;
    for(let k=0;k<body.length;k++){
      const two=body.slice(k,k+2);
      if(two==='[['||two==='{{'){depth++;c2+=two;k++;continue;}
      if(two===']]'||two==='}}'){depth=Math.max(0,depth-1);c2+=two;k++;continue;}
      if(body[k]==='|'&&depth===0){segs.push(c2);c2='';continue;}
      c2+=body[k];
    }
    segs.push(c2);
    const cell=clean(segs[segs.length-1]);
    cur.push({cell,attrs:clean(segs.slice(0,-1).join(' | '))});
  }
}
if(cur.length)rows.push(cur);
const out=[];let lastDiv=null;
for(const cells of rows){
  if(cells.length<3)continue;
  const dist=cells[0].cell;
  if(!dist||dist==='+'||/^(File|File:)/.test(dist))continue;
  if(dist==='District'){continue;} // header artifact
  const div=cells[cells.length-1].cell;
  const hq=cells[1].cell;
  if(div&&DIVS.includes(div))lastDiv=div;
  out.push({district:dist.replace(/ District$/,''),hq:hq,division:cells[0].attrs.includes('rowspan')||DIVS.includes(div)?lastDiv:lastDiv,rowspanDiv:cells[cells.length-1].attrs.includes('rowspan')});
}
fs.writeFileSync('/home/z/my-project/research/cache/districts_list.json',JSON.stringify(out,null,1));
console.log('rows:',out.length);
const seen=new Set();let dup=0;
out.forEach(o=>{
  if(seen.has(o.district)){dup++;console.log('DUP',o.district);}
  seen.add(o.district);
  console.log(o.district,'| hq:',o.hq,'| div:',o.division,o.rowspanDiv?'(rowspan marker)':'');
});
console.log('unique:',seen.size,'dups:',dup);
