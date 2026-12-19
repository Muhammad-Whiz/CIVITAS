const fs=require('fs');
const path='/home/z/my-project/research/cache/';
const pages=fs.readdirSync(path).filter(f=>f.startsWith('NA-')&&f.endsWith('.txt'));

function stripTemplates(s){ // brace-aware strip of {{efn ...}} / {{cite ...}} keeping nothing
  let out='';let i=0;let depth=0;let start=-1;
  while(i<s.length){
    if(s[i]==='{'&&s[i+1]==='{'){ if(depth===0){start=i;} depth++; i+=2; continue; }
    if(s[i]==='}'&&s[i+1]==='}'){ depth--; if(depth===0){ out+=' '; i+=2; continue; } i+=2; continue; }
    if(depth===0) out+=s[i];
    i++;
  }
  return out;
}
function clean(s){
  s=stripTemplates(s);
  s=s.replace(/<ref[^>]*\/>/g,'').replace(/<ref[^>]*>[\s\S]*?<\/ref>/g,'');
  s=s.replace(/\[\[(?:[^\]|]*\|)?([^\]|]*)\]\]/g,'$1');
  s=s.replace(/'''?/g,'');
  s=s.replace(/<[^>]+>/g,'');
  s=s.replace(/\s+/g,' ').trim();
  // remove trailing parenthetical disambiguators
  return s.trim();
}
function parseTemplates(sec,which){ // which: 'winning candidate' or 'candidate'
  const res=[];let idx=0;
  while(true){
    let pat=which==='winning candidate'?'{{Election box winning candidate':'{{Election box candidate';
    let i=sec.indexOf(pat,idx);
    if(i<0)break;
    // ensure not 'winning candidate' when searching 'candidate'
    if(which==='candidate'&&sec.startsWith('winning candidate',i+12+7)){idx=i+1;continue;}
    // collect until braces balance
    let depth=0,j=i;
    for(;j<sec.length;j++){
      if(sec[j]==='{')depth++;
      else if(sec[j]==='}'){depth--;if(depth===0){j++;break;}}
    }
    const body=sec.slice(i+2,j-2);
    idx=j;
    const fields={};
    // split top-level by | (tracking both {} and [] nesting)
    let d=0,bd=0,cur='',parts=[];
    for(let k=0;k<body.length;k++){
      if(body[k]==='{')d++;
      if(body[k]==='}')d--;
      if(body[k]==='[')bd++;
      if(body[k]===']')bd=Math.max(0,bd-1);
      if(body[k]==='|'&&d===0&&bd===0){parts.push(cur);cur='';continue;}
      cur+=body[k];
    }
    parts.push(cur);
    parts.forEach(p=>{const eq=p.indexOf('=');if(eq>0){fields[p.slice(0,eq).trim()]=p.slice(eq+1).trim();}});
    res.push({party:fields.party||null,candidate:fields.candidate||null,votes:fields.votes||null,percentage:fields.percentage||null,rawCandidate:fields.candidate||null});
  }
  return res;
}
function partyCode(p){
  if(!p)return null;
  const map={'Pakistan Tehreek-e-Insaf':'PTI','Pakistan Muslim League (N)':'PML-N','Pakistan Peoples Party':'PPP',"Pakistan People's Party":'PPP','Pakistan Peoples Party Parliamentarians':'PPP','Jamiat Ulema-e-Islam (F)':'JUI-F','Awami National Party':'ANP','Independent politician':'IND','Independent (politician)':'IND','Independent':'IND','Jamiat Ulema-e-Islam Pakistan (Nazryati)':'JUI-N','Sunni Ittehad Council':'SIC','Pakistan Tehreek-e-Insaf Parliamentarians':'PTI-P','Muttahida Majlis-e-Amal':'MMA','Pashtunkhwa Milli Awami Party':'PkMAP','Balochistan National Party (Mengal)':'BNP-M','Tehreek-e-Labbaik Pakistan':'TLP','Qaumi Watan Party':'QWP','Pakistan Muslim League (Q)':'PML-Q','Jamaat-e-Islami':'JI','Jamiat Ulema-e-Pakistan (Noorani)':'JUP-N','Majlis Wahdat-e-Muslimeen':'MWM','Pakistan Muslim League':'PML','Communist Party of Pakistan':'CPP','Mazdoor Kisan Party':'MKP','Balochistan Awami Party':'BAP','Istehkam-e-Pakistan Party':'IPP','National Party':'NP','Awami National Party (Wali)':'ANP-W','Awami Jamhoori Ittehad Pakistan':'AJIP','Khudai Khidmatgar':'KK','Pakistan Justice and Democratic Party':'PJDP','Jinnah National Party':'JNP','Markazi Jamiat Ahle Hadith':'JAHC','Balochistan National Party':'BNP','Pak Sarzameen Party':'PSP','Muttahida Qaumi Movement – Pakistan':'MQM-P','Usba-e-Pakistan':'Usba-e-Pakistan','Pakistan Awami Party':'PAP','Pasban Democratic Party':'PDP','Jafaria Alliance Pakistan':'JAP','Tehreek Jawan-e-Pakistan':'TJP','Awami Tehreek':'AT','Pakistan Muslim League (J)':'PML-J','Pakistan Muslim League (F)':'PML-F','National Movement':'NM','Jamhoori Wattan Party':'JWP','Hazara Democratic Party':'HDP','Amun Taraqqi Party':'ATP','Barabari Party Pakistan':'BPP','Pakistan Falah Party':'PFP','Qaumi Inqilabi Party':'QIP','Tehreek-e-Insaf-e-Pakistan':'TIP','All Pakistan Muslim League':'APML','Pakistan Islamic Medical Association':'PIMA','World Memon Organisation':'WMO','Aman Committee':'AC'};
  return map[p]||p;
}
function infoboxField(txt,field){
  const st=txt.indexOf('{{Infobox constituency');
  if(st<0)return null;
  let d=0,i=st;
  for(;i<txt.length;i++){ if(txt[i]==='{')d++; else if(txt[i]==='}'){d--;if(d===0){i++;break;}} }
  const block=txt.slice(st,i);
  const m=block.match(new RegExp('\\|'+field+'\\s*=([^|\\n]+)'));
  return m?m[1].trim():null;
}
const out={};
for(const f of pages.sort()){
  const txt=fs.readFileSync(path+f,'utf8');
  const lines=txt.split('\n');
  let si=-1;
  for(let i=0;i<lines.length;i++){
    if(/^={1,4}\s*(Election 2024|2024 general election|2024 election|2024 Pakistani general election|General election 2024)\s*={1,4}$/.test(lines[i].trim())){si=i;break;}
  }
  const infoboxName=infoboxField(txt,'name');
  const region=infoboxField(txt,'region');
  const regionClean=region?clean(region.replace(/\s+/g,' ')):null;
  const prev=infoboxField(txt,'previous');
  if(si<0){out[f]={error:'no 2024 section',infoboxName,region:regionClean};continue;}
  let ei=lines.length;
  for(let j=si+1;j<lines.length;j++){if(/^={1,4} /.test(lines[j].trim())){ei=j;break;}}
  const sec=lines.slice(si,ei).join('\n');
  const cands=parseTemplates(sec,'winning candidate').concat(parseTemplates(sec,'candidate'));
  const nonOther=cands.filter(c=>c.candidate&&!/others/i.test(c.candidate)).map(c=>({party:c.party,candidate:clean(c.candidate),votes:c.votes,percentage:c.percentage,ptifiled:/Filed nomination papers as (a )?PTI candidate/.test(c.rawCandidate||'')}));
  const win=nonOther[0]||null;
  const runner=nonOther[1]||null;
  const prose=sec.slice(0,sec.indexOf('{{Election box'));
  const ptiInd=(win&&win.ptifiled)||/PTI.{0,40}independent|independent.{0,40}PTI|Filed nomination papers as PTI candidate but ECP allowed (him|her) to run as an (in|In)dependent/i.test(prose);
  out[f]={infoboxName:infoboxName?clean(infoboxName.replace(/\s+/g,' ')):null,region:regionClean,previous:prev?clean(prev):null,win,runner,ptiBackedIndependent:ptiInd,noteProse:clean(prose).slice(0,400)};
}
fs.writeFileSync('/home/z/my-project/research/cache/na_results.json',JSON.stringify(out,null,1));
let ok=0,miss=[];
for(const [f,v] of Object.entries(out)){
  if(v.win&&v.win.candidate){ok++;}else{miss.push(f);}
}
console.log('pages:',Object.keys(out).length,'with winner:',ok,'missing:',miss);
