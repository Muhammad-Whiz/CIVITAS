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
function infobox(s){
  const st=s.indexOf('{{Infobox settlement');
  if(st<0)return null;
  let d=0,i=st;
  for(;i<s.length;i++){ if(s[i]==='{')d++; else if(s[i]==='}'){d--;if(d===0){i++;break;}} }
  return s.slice(st,i);
}
function field(box,field){
  const m=box.match(new RegExp('\\|\\s*'+field+'\\s*=\\s*([^|\\n]*(?:\\n(?!\\|)[^|\\n]*)*)'));
  return m?m[1].trim():null;
}
function clean(c){
  c=c.replace(/\[\[(?:[^\]|]*\|)?([^\]|]*)\]\]/g,'$1');
  c=c.replace(/\{\{(?:[^}{]|\{[^}]*\})*\}\}/g,'');
  c=c.replace(/'''?/g,'');
  c=c.replace(/<ref[^>]*\/>/g,'').replace(/<ref[^>]*>[\s\S]*?<\/ref>/g,'');
  c=c.replace(/<[^>]+>/g,'');
  return c.trim();
}
const out={};
for(const f of files){
  const s=fs.readFileSync(path+f+'.txt','utf8');
  const box=infobox(s)||'';
  const lines=s.split('\n');
  // find tehsil-related sections
  const secs=[];
  for(let i=0;i<lines.length;i++){
    const t=lines[i].trim();
    if(/^={2,4} /.test(t)&&/tehsil|sub-div|subdiv|administ/i.test(t)){
      let j=i+1;
      let buf=[];
      while(j<lines.length&&!/^={2,4} /.test(lines[j].trim())&&buf.length<60){buf.push(lines[j]);j++;}
      secs.push({header:t,content:buf.join('\n')});
    }
  }
  out[f]={
    name:field(box,'name'),
    seat:field(box,'seat'),
    seatType:field(box,'seat_type'),
    division:field(box,'subdivision_name2'),
    partsType:field(box,'parts_type'),
    parts:field(box,'parts'),
    tehsilsField:field(box,'tehsils'),
    sections:secs.map(x=>({header:x.header,content:x.content.slice(0,1500)}))
  };
}
fs.writeFileSync('/home/z/my-project/research/cache/tehsil_extract.json',JSON.stringify(out,null,1));
console.log('done',Object.keys(out).length);
