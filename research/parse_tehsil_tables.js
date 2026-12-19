const fs=require('fs');
const path='/home/z/my-project/research/cache/';
const files=[
'Abbottabad_District','Allai_District','Battagram_District','Buner_District','Bajaur_District','Bannu_District',
'Charsadda_District,_Pakistan','Central_Dir_District','Dera_Ismail_Khan_District','Hangu_District,_Pakistan',
'Haripur_District','Khyber_District','Karak_District','Kolai_Palas_District','Kohat_District','Kurram_District',
'Lakki_Marwat_District','Lower_Chitral_District','Lower_Dir_District','Lower_Kohistan_District',
'Lower_South_Waziristan_District','Malakand_District','Mansehra_District','Mardan_District','Mohmand_District',
'North_Waziristan_District','Nowshera_District','Orakzai_District','Paharpur_District','Peshawar_District',
'Shangla_District','Swabi_District','Swat_District','Tank_District','Torghar_District','Upper_Chitral_District',
'Upper_Dir_District','Upper_Kohistan_District','Upper_South_Waziristan_District','Upper_Swat_District'];
function clean(c){
  c=c.replace(/<ref[^>]*\/>/g,'').replace(/<ref[^>]*>[\s\S]*?<\/ref>/g,'');
  c=c.replace(/\[\[(?:[^\]|]*\|)?([^\]|]*)\]\]/g,'$1');
  c=c.replace(/\{\{(?:[^}{]|\{[^}]*\})*\}\}/g,'');
  c=c.replace(/'''?/g,'');
  c=c.replace(/<[^>]+>/g,'');
  c=c.replace(/\(.*?\)/g,'');
  return c.trim();
}
function extractFirstColTable(lines,ti){
  // ti = index of {| ; returns {headers:[], rows:[[cells]]}
  const rows=[];let cur=[];let headers=[];
  for(let i=ti;i<lines.length;i++){
    const t=lines[i].trim();
    if(t==='|}'){break;}
    if(t==='|-'){if(cur.length)rows.push(cur);cur=[];continue;}
    if(t.startsWith('!')){
      const hh=clean(t.slice(1));
      if(hh)headers.push(hh);
      continue;
    }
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
      cur.push(clean(segs[segs.length-1]));
    }
  }
  if(cur.length)rows.push(cur);
  return {headers,rows};
}
const out={};
for(const f of files){
  const s=fs.readFileSync(path+f+'.txt','utf8');
  const lines=s.split('\n');
  const found=[];
  for(let i=0;i<lines.length;i++){
    const t=lines[i].trim();
    if(t.startsWith('{|')){
      const tb=extractFirstColTable(lines,i);
      const h0=tb.headers[0]||'';
      if(/tehsil|sub.?divis/i.test(h0)){
        const names=tb.rows.map(r=>r[0]).filter(x=>x&&!/^(Name|Tehsil|Area|Pop|Density|Literacy|Union|Location|\d|Total)/i.test(x));
        found.push({line:i,header0:h0,count:names.length,names});
        if(found.length>=3)break;
      }
    }
  }
  out[f]=found;
}
fs.writeFileSync('/home/z/my-project/research/cache/tehsil_tables.json',JSON.stringify(out,null,1));
for(const [f,arr] of Object.entries(out)){
  console.log('#### '+f);
  arr.forEach(a=>console.log('  L'+a.line+' ['+a.header0.slice(0,20)+'] n='+a.count+': '+a.names.join(', ').slice(0,300)));
  if(!arr.length)console.log('  NO TEHSIL TABLE');
}
