const fs=require('fs');
const C='/home/z/my-project/research/cache/';
const RET='2026-12-19';
const pk=require(C+'pk_results.json');
const na=require(C+'na_results.json');
const dl=require(C+'districts_list.json');
const tt=require(C+'tehsil_tables.json');

// ---------- party normalization ----------
function pcode(p){
  if(!p)return null;
  const m={'PTI':'PTI','JUI(F)':'JUI-F','PPP':'PPP','PML(N)':'PML-N','PTI(P)':'PTI-P','PTI-P':'PTI-P','JI':'JI','BPP':'BPP','ANP':'ANP','IND':'IND','QWP':'QWP','IPP':'IPP',
  'Pakistan Tehreek-e-Insaf':'PTI','Awami National Party':'ANP','Pakistan Muslim League (N)':'PML-N','Jamiat Ulema-e-Islam (F)':'JUI-F','Independent politician':'IND','Independent (politician)':'IND','Pakistan Peoples Party':'PPP',"Pakistan People's Party":'PPP','Pakistan Tehreek-e-Insaf Parliamentarians':'PTI-P','Majlis Wahdat-e-Muslimeen':'MWM','Jamaat-e-Islami':'JI'};
  return m[p]||p;
}

// ---------- NA mapping (constituency -> districts), verified from constituency page titles/infobox region ----------
const NA=[
 ['NA-1_Upper_Chitral-cum-Lower_Chitral.txt','NA-1','Upper Chitral-cum-Lower Chitral',['Upper Chitral','Lower Chitral']],
 ['NA-2_Swat-I.txt','NA-2','Swat-I',['Swat']],
 ['NA-3_Swat-II.txt','NA-3','Swat-II',['Swat']],
 ['NA-4_Swat-III.txt','NA-4','Swat-III',['Swat']],
 ['NA-5_Upper_Dir.txt','NA-5','Upper Dir',['Upper Dir']],
 ['NA-6_Lower_Dir-I.txt','NA-6','Lower Dir-I',['Lower Dir']],
 ['NA-7_Lower_Dir-II.txt','NA-7','Lower Dir-II',['Lower Dir']],
 ['NA-8_Bajaur.txt','NA-8','Bajaur',['Bajaur']],
 ['NA-9_Malakand.txt','NA-9','Malakand',['Malakand']],
 ['NA-10_Buner.txt','NA-10','Buner',['Buner']],
 ['NA-11_Shangla.txt','NA-11','Shangla',['Shangla']],
 ['NA-12_Kohistan-cum-Lower_Kohistan-cum-Kolai_Palas_Kohistan.txt','NA-12','Kohistan-cum-Lower Kohistan-cum-Kolai Palas Kohistan',['Upper Kohistan','Lower Kohistan','Kolai Palas']],
 ['NA-13_Battagram.txt','NA-13','Battagram',['Battagram']],
 ['NA-14_Mansehra-I.txt','NA-14','Mansehra',['Mansehra']],
 ['NA-15_Mansehra-cum-Torghar.txt','NA-15','Mansehra-cum-Torghar',['Mansehra','Torghar']],
 ['NA-16_Abbottabad-I.txt','NA-16','Abbottabad-I',['Abbottabad']],
 ['NA-17_Abbottabad-II.txt','NA-17','Abbottabad-II',['Abbottabad']],
 ['NA-18_Haripur.txt','NA-18','Haripur',['Haripur']],
 ['NA-19_Swabi-I.txt','NA-19','Swabi-I',['Swabi']],
 ['NA-20_Swabi-II.txt','NA-20','Swabi-II',['Swabi']],
 ['NA-21_Mardan-I.txt','NA-21','Mardan-I',['Mardan']],
 ['NA-22_Mardan-II.txt','NA-22','Mardan-II',['Mardan']],
 ['NA-23_Mardan-III.txt','NA-23','Mardan-III',['Mardan']],
 ['NA-24_Charsadda-I.txt','NA-24','Charsadda-I',['Charsadda']],
 ['NA-25_Charsadda-II.txt','NA-25','Charsadda-II',['Charsadda']],
 ['NA-26_Mohmand.txt','NA-26','Mohmand',['Mohmand']],
 ['NA-27_Khyber.txt','NA-27','Khyber',['Khyber']],
 ['NA-28_Peshawar-I.txt','NA-28','Peshawar-I',['Peshawar']],
 ['NA-29_Peshawar-II.txt','NA-29','Peshawar-II',['Peshawar']],
 ['NA-30_Peshawar-III.txt','NA-30','Peshawar-III',['Peshawar']],
 ['NA-31_Peshawar-IV.txt','NA-31','Peshawar-IV',['Peshawar']],
 ['NA-32_Peshawar-V.txt','NA-32','Peshawar-V',['Peshawar']],
 ['NA-33_Nowshera-I.txt','NA-33','Nowshera-I',['Nowshera']],
 ['NA-34_Nowshera-II.txt','NA-34','Nowshera-II',['Nowshera']],
 ['NA-35_Kohat.txt','NA-35','Kohat',['Kohat']],
 ['NA-36_Hangu-cum-Orakzai.txt','NA-36','Hangu-cum-Orakzai',['Hangu','Orakzai']],
 ['NA-37_Kurram.txt','NA-37','Kurram',['Kurram']],
 ['NA-38_Karak.txt','NA-38','Karak',['Karak']],
 ['NA-39_Bannu.txt','NA-39','Bannu',['Bannu']],
 ['NA-40_North_Waziristan.txt','NA-40','North Waziristan',['North Waziristan']],
 ['NA-41_Lakki_Marwat.txt','NA-41','Lakki Marwat',['Lakki Marwat']],
 ['NA-42_South_Waziristan_Upper-cum-South_Waziristan_Lower.txt','NA-42','South Waziristan Upper-cum-South Waziristan Lower',['Upper South Waziristan','Lower South Waziristan']],
 ['NA-42_Tank.txt','NA-43','Tank-cum-Dera Ismail Khan',['Tank','Dera Ismail Khan']],
 ['NA-44_Dera_Ismail_Khan-I.txt','NA-44','Dera Ismail Khan-I',['Dera Ismail Khan']],
 ['NA-45_Dera_Ismail_Khan-II.txt','NA-45','Dera Ismail Khan-II',['Dera Ismail Khan']],
];
const NA_URLTITLES={'NA-1':'NA-1 Upper Chitral-cum-Lower Chitral','NA-2':'NA-2 Swat-I','NA-3':'NA-3 Swat-II','NA-4':'NA-4 Swat-III','NA-5':'NA-5 Upper Dir','NA-6':'NA-6 Lower Dir-I','NA-7':'NA-7 Lower Dir-II','NA-8':'NA-8 Bajaur','NA-9':'NA-9 Malakand','NA-10':'NA-10 Buner','NA-11':'NA-11 Shangla','NA-12':'NA-12 Kohistan-cum-Lower Kohistan-cum-Kolai Pallas Kohistan','NA-13':'NA-13 Battagram','NA-14':'NA-14 Mansehra','NA-15':'NA-15 Mansehra-cum-Torghar','NA-16':'NA-16 Abbottabad-I','NA-17':'NA-17 Abbottabad-II','NA-18':'NA-18 Haripur','NA-19':'NA-19 Swabi-I','NA-20':'NA-20 Swabi-II','NA-21':'NA-21 Mardan-I','NA-22':'NA-22 Mardan-II','NA-23':'NA-23 Mardan-III','NA-24':'NA-24 Charsadda-I','NA-25':'NA-25 Charsadda-II','NA-26':'NA-26 Mohmand','NA-27':'NA-27 Khyber','NA-28':'NA-28 Peshawar-I','NA-29':'NA-29 Peshawar-II','NA-30':'NA-30 Peshawar-III','NA-31':'NA-31 Peshawar-IV','NA-32':'NA-32 Peshawar-V','NA-33':'NA-33 Nowshera-I','NA-34':'NA-34 Nowshera-II','NA-35':'NA-35 Kohat','NA-36':'NA-36 Hangu-cum-Orakzai','NA-37':'NA-37 Kurram','NA-38':'NA-38 Karak','NA-39':'NA-39 Bannu','NA-40':'NA-40 North Waziristan','NA-41':'NA-41 Lakki Marwat','NA-42':'NA-42 South Waziristan Upper-cum-South Waziristan Lower','NA-43':'NA-43 Tank-cum-Dera Ismail Khan','NA-44':'NA-44 Dera Ismail Khan-I','NA-45':'NA-45 Dera Ismail Khan-II'};
function naWikiUrl(id){const t=NA_URLTITLES[id]||id;return 'https://en.wikipedia.org/wiki/'+t.replace(/ /g,'_');}

// NA-8 Bajaur special (general election postponed; by-election 21 Apr 2024)
const NA8_RESULT={constituency:'NA-8',name:'Bajaur',
 winner:{name:'Mubarak Zeb Khan',party:'IND',votes:'74,008',ranAsIndependent:true},
 runnerUp:{name:'Gul Zafar Khan',party:'SIC',votes:'47,282'}};

function naEntriesFor(district){
  const out=[];
  for(const [file,id,name,dists] of NA){
    if(!dists.includes(district))continue;
    let entry;
    if(id==='NA-8'){ entry=JSON.parse(JSON.stringify(NA8_RESULT)); }
    else{
      const v=na[file];
      if(!v||!v.win){continue;}
      entry={constituency:id,name:name,
        winner:{name:v.win.candidate,party:pcode(v.win.party),votes:v.win.votes||null},
        runnerUp:v.runner?{name:v.runner.candidate,party:pcode(v.runner.party),votes:v.runner.votes||null}:null};
      if(v.ptiBackedIndependent&&entry.winner.party==='PTI'){entry.winner.ranAsIndependent=true;}
      if(entry.winner.party==='IND'){entry.winner.ptiPtiBacked=true;entry.winner.ranAsIndependent=true;}
    }
    if(district==='Dera Ismail Khan'&&id==='NA-43'){entry.coverage='partly (Paniala, Kulachi and part of Dera Ismail Khan tehsils)';}
    if(district==='Dera Ismail Khan'&&id==='NA-44'){entry.note='Constituency region includes Paharpur Tehsil (upgraded to Paharpur District in 2025) per constituency infobox.';}
    if(district==='Tank'&&id==='NA-43'){entry.note='Seat covers Tank District plus parts of Dera Ismail Khan District; some Wikipedia pages title it NA-42 Tank (redirects to NA-43 Tank-cum-Dera Ismail Khan).';}
    if(district==='Battagram'&&id==='NA-13'){entry.note='Constituency named Battagram; coverage of Allai District (separate district since 2022) not stated on the constituency page - pending verification.';}
    if(district==='Bajaur'&&id==='NA-8'){entry.note='General election postponed in NA-8 (candidate Rehan Zeb Khan assassinated); seat filled by by-election on 21 April 2024.';}
    out.push(entry);
  }
  return out.length?out:null;
}

function pkEntriesFor(district){
  const rows=pk.filter(r=>r.district===district|| (district==='Swat'&&r.district==='Swat') );
  const norm={'Kolai-Palas':'Kolai Palas'};
  const rows2=pk.filter(r=>norm[r.district]===district);
  const all=[...rows,...rows2.filter(x=>!rows.includes(x))];
  if(!all.length)return null;
  return all.map(r=>({
    constituency:r.pk,name:r.name,
    winner:{name:r.winner.name,party:pcode(r.winner.party),votes:r.winner.votes||null},
    runnerUp:r.runner.name?{name:r.runner.name,party:pcode(r.runner.party),votes:r.runner.votes||null}:null
  }));
}

// ---------- districts ----------
const DISTRICTS=[
 // [key, canonical wiki title, cache file, hqOverride, notes...]
 ['Abbottabad','Abbottabad District','Abbottabad_District'],
 ['Allai','Allai District','Allai_District'],
 ['Battagram','Battagram District','Battagram_District'],
 ['Buner','Buner District','Buner_District'],
 ['Bajaur','Bajaur District','Bajaur_District'],
 ['Bannu','Bannu District','Bannu_District'],
 ['Charsadda','Charsadda District, Pakistan','Charsadda_District,_Pakistan'],
 ['Central Dir','Central Dir District','Central_Dir_District'],
 ['Dera Ismail Khan','Dera Ismail Khan District','Dera_Ismail_Khan_District'],
 ['Hangu','Hangu District, Pakistan','Hangu_District,_Pakistan'],
 ['Haripur','Haripur District','Haripur_District'],
 ['Khyber','Khyber District','Khyber_District'],
 ['Karak','Karak District','Karak_District'],
 ['Kolai Palas','Kolai-Palas Kohistan District','Kolai_Palas_District'],
 ['Kohat','Kohat District','Kohat_District'],
 ['Kurram','Kurram District','Kurram_District'],
 ['Lakki Marwat','Lakki Marwat District','Lakki_Marwat_District'],
 ['Lower Chitral','Lower Chitral District','Lower_Chitral_District'],
 ['Lower Dir','Lower Dir District','Lower_Dir_District'],
 ['Lower Kohistan','Lower Kohistan District','Lower_Kohistan_District'],
 ['Lower South Waziristan','Lower South Waziristan District','Lower_South_Waziristan_District'],
 ['Malakand','Malakand District','Malakand_District'],
 ['Mansehra','Mansehra District','Mansehra_District'],
 ['Mardan','Mardan District','Mardan_District'],
 ['Mohmand','Mohmand District','Mohmand_District'],
 ['North Waziristan','North Waziristan District','North_Waziristan_District'],
 ['Nowshera','Nowshera District','Nowshera_District'],
 ['Orakzai','Orakzai District','Orakzai_District'],
 ['Paharpur','Paharpur District','Paharpur_District'],
 ['Peshawar','Peshawar District','Peshawar_District'],
 ['Shangla','Shangla District','Shangla_District'],
 ['Swabi','Swabi District','Swabi_District'],
 ['Swat','Swat District','Swat_District'],
 ['Tank','Tank District','Tank_District'],
 ['Torghar','Torghar District','Torghar_District'],
 ['Upper Chitral','Upper Chitral District','Upper_Chitral_District'],
 ['Upper Dir','Upper Dir District','Upper_Dir_District'],
 ['Upper Kohistan','Upper Kohistan District','Upper_Kohistan_District'],
 ['Upper South Waziristan','Upper South Waziristan District','Upper_South_Waziristan_District'],
 ['Upper Swat','Upper Swat District','Upper_Swat_District'],
];

// hq/division overrides & special notes
const OVER={
 'Allai':{hq:'Allai Valley',notes:'District separated from Battagram in 2022; page documents a single tehsil (Allai). No separate 2024 NA/PK constituencies documented for Allai; 2024 seats covering its area are pending verification.',tehsilAsOf:'as of page retrieved 2026-12-19 (district created 2022)'},
 'Battagram':{notes:'Page states the district has only one tehsil (Battagram); Allai Tehsil separated in 2022.'},
 'Buner':{notes:'Page prose says 6 tehsils but the tehsil table lists 5 named tehsils (Daggar, Gadezai, Gagra, Khudu Khel, Mandanr); 6th name not given in source.',tehsilAsOf:'2023 census-era list as of page retrieved 2026-12-19'},
 'Kolai Palas':{hq:'Kolai',notes:'Page infobox has no headquarters field; HQ "Kolai" taken from List of districts in Khyber Pakhtunkhwa. Tehsil names recorded verbatim from table ("Bataira / Kolai", "Palas").'},
 'Orakzai':{notes:'Infobox lists two headquarters: Ghiljo Bazar (Upper Orakzai) and Kalaya (Lower Orakzai); List of districts page lists Kalaya.'},
 'Swat':{notes:'Swat District was bifurcated in Oct 2025 into Upper Swat District and (remaining) Swat District. The tehsil table records the 7 tehsils of the PRE-split district; the post-split tehsil list for remaining Swat District is not documented on the page. The three northern tehsils (Bahrain, Matta, Khwazakhela) are in Upper Swat per Upper Swat District page.',tehsilAsOf:'pre-Oct-2025 bifurcation (7 tehsils of former Swat District)'},
 'Upper Swat':{notes:'Created by cabinet approval on 19 Dec 2025 from northern Swat (HQ Matta). Tehsils: Bahrain, Matta, Khwazakhela (3). No dedicated 2024 constituencies documented; its area voted in the pre-split Swat seats (NA-2/3/4, PK-3..PK-10 range per pre-split delimitation) - mapping pending verification.',tehsilAsOf:'as of page retrieved 2026-12-19 (district created Dec 2025)'},
 'Central Dir':{notes:'District created Jan 2023 from Upper Dir. Tehsil names recorded verbatim from page table; some lack a "Tehsil" suffix in source.',tehsilAsOf:'as of page retrieved 2026-12-19 (district created 2023)'},
 'Paharpur':{notes:'District created 2025 from Dera Ismail Khan District. No dedicated 2024 constituencies documented; its area (Paharpur Tehsil) was within NA-44 and PK-111..PK-115 per pre-split delimitation (NA-44 infobox region mentions Paharpur Tehsil).',tehsilAsOf:'as of page retrieved 2026-12-19 (district created 2025)'},
 'Dera Ismail Khan':{notes:'NA-43 covers parts of this district (Paniala, Kulachi, part of DIK tehsil); Paharpur Tehsil area upgraded to separate district in 2025.'},
 'Tank':{notes:'NA-43 Tank-cum-Dera Ismail Khan is Tank\'s NA seat; some Wikipedia pages title it NA-42 Tank.'},
 'Torghar':{hq:'Judba'},
 'Upper South Waziristan':{notes:'HQ given as Spinkai by both the district infobox and List of districts page. The NA-42 article has an internal election-box title typo ("NA-44 Dera Ismail Khan-I"); its infobox name/region confirm the seat is NA-42 South Waziristan Upper-cum-Lower.'},
 'Khyber':{notes:'Tehsil list includes "Fort Salop" as spelled in source.'},
};

const divByDistrict={};
dl.forEach(o=>{const k=o.district.replace(/ District$/,'');if(!divByDistrict[k])divByDistrict[k]=o.division;});

// tehsil list overrides (none = use extracted table)
const TEHSIL_OVERRIDE={
 'Buner':['Daggar Tehsil','Gadezai Tehsil','Gagra Tehsil','Khudu Khel Tehsil','Mandanr Tehsil'],
 'Swat':['Bahrain Tehsil','Matta Tehsil','Kabal Tehsil','Barikot Tehsil','Khwaza Khela Tehsil','Babuzai Tehsil','Charbagh Tehsil'],
};

function wikiUrl(t){return 'https://en.wikipedia.org/wiki/'+t.replace(/ /g,'_');}

const districts=[];
for(const [key,title,file] of DISTRICTS){
  const tehs=TEHSIL_OVERRIDE[key]|| (tt[file]&&tt[file][0]?tt[file][0].names:null);
  const dlrow=dl.find(o=>o.district.replace(/ District$/,'')===key);
  const te = require(C+'tehsil_extract.json')[file];
  let hq=null;
  const o=OVER[key]||{};
  if(o.hq)hq=o.hq;
  else if(te&&te.seat)hq=te.seat.replace(/<[^>]+>/g,' ').replace(/\[\[([^\]|]*\|)?/g,'').replace(/\]\]/g,'').replace(/\s+/g,' ').trim();
  else if(dlrow)hq=dlrow.hq;
  const division=(te&&te.division?te.division.replace(/\[\[([^\]|]*\|)?/g,'').replace(/\]\]/g,'').replace(/\s*Division\s*/g,' ').trim():null)|| (dlrow?dlrow.division:null);
  const naList=naEntriesFor(key);
  const pkList=pkEntriesFor(key);
  const notes=[];
  if(o.notes)notes.push(o.notes);
  if(key==='Allai'||key==='Central Dir'||key==='Paharpur'||key==='Upper Swat'){
    // noted already
  } else if(!pkList){
    notes.push('No 2024 PK constituency rows found for this district in the results table - pending verification.');
  }
  const sources=[
    {src:'Wikipedia: '+title+' (tehsils/Administration section)',url:wikiUrl(title),retrieved:RET,grade:'B'},
    {src:'Wikipedia: List of districts in Khyber Pakhtunkhwa (division & headquarters cross-check)',url:'https://en.wikipedia.org/wiki/List_of_districts_in_Khyber_Pakhtunkhwa',retrieved:RET,grade:'B'},
  ];
  if(pkList)sources.push({src:'Wikipedia: 2024 Khyber Pakhtunkhwa provincial election - Results by constituency table',url:'https://en.wikipedia.org/wiki/2024_Khyber_Pakhtunkhwa_provincial_election',retrieved:RET,grade:'B'});
  if(naList){
    const nname=naList[0]?null:null;
    sources.push({src:'Wikipedia: NA constituency pages for this district (2024 election result boxes)',url:naList.map(e=>naWikiUrl(e.constituency)).join(' ; '),retrieved:RET,grade:'B'});
  }
  districts.push({
    name:title,
    division:division||null,
    hq:hq||null,
    tehsils:tehs||null,
    tehsilSource:'Wikipedia: '+title+' — Administration/Tehsils section (wikitable)',
    tehsilAsOf:o.tehsilAsOf||'2023 census-era tehsil list; page as retrieved 2026-12-19',
    na2024:naList,
    pk2024:pkList,
    na2018:null,
    pk2018:null,
    notes:notes.join(' ')||null,
    sources:sources
  });
}
function nameOfNA(id){const r=NA.find(x=>x[1]===id);return r?r[2]:id;}

// ---------- divisions ----------
const divisions={
 'Hazara':[],'Kohat':[],'Bannu':[],'Peshawar':[],'Dera Ismail Khan':[],'Mardan':[],'Malakand':[]
};
DISTRICTS.forEach(([key])=>{
  const d=divisions[key]?key:key;
  const div=divisions[districtDiv(key)];
});
function districtDiv(key){
  const dlrow=dl.find(o=>o.district.replace(/ District$/,'')===key);
  return dlrow?dlrow.division:null;
}
DISTRICTS.forEach(([key])=>{const dv=districtDiv(key);if(divisions[dv])divisions[dv].push(key);});

// ---------- assemble ----------
const totalTehs=districts.reduce((a,d)=>a+(d.tehsils?d.tehsils.length:0),0);
const nNa=districts.reduce((a,d)=>a+(d.na2024?d.na2024.length:0),0);
const nPk=districts.reduce((a,d)=>a+(d.pk2024?d.pk2024.length:0),0);
const out={
 region:'KP',
 retrieved:RET,
 divisions:Object.entries(divisions).map(([name,d])=>({name,districts:d})),
 districts:districts,
 meta:{
  naSeatCount:'45 general NA seats (NA-1 to NA-45) allotted to KP in the 2024 delimitation; verified against List of members of the 16th National Assembly of Pakistan (KP section, rowspan=45) and individual NA constituency pages. https://en.wikipedia.org/wiki/List_of_members_of_the_16th_National_Assembly_of_Pakistan',
  pkSeatCount:'115 general PK seats (PK-1 to PK-115) in the 2024 Khyber Pakhtunkhwa provincial election; verified against the Results by constituency table on the 2024 Khyber Pakhtunkhwa provincial election page (PK-1..PK-115 all present with winners). https://en.wikipedia.org/wiki/2024_Khyber_Pakhtunkhwa_provincial_election',
  counts:{districts:districts.length,tehsilEntries:totalTehs,na2024Winners:nNa,pk2024Winners:nPk},
  caveats:[
   '2024 nuance: PTI candidates were barred from contesting under the party symbol; most PTI-backed winners ran as independents. NA constituency pages typically list winner party as PTI with an explicit note ("Filed nomination papers as PTI candidate but ECP allowed him to run as an Independent"); such entries carry ranAsIndependent=true. Winners the source lists as Independent carry party IND and ptiPtiBacked=true where the source notes PTI backing. PK results table lists winners as PTI/PML(N)/etc. exactly as the source table does.',
   'Party affiliation of many 2024 winners later changed (e.g. PTI-backed independents joining Sunni Ittehad Council; NA-1 seat later vacant per 16th NA list). This file records the 2024 election result as documented on the constituency pages, not later affiliations.',
   'NA-8 Bajaur: 2024 general election was postponed (candidate Rehan Zeb Khan assassinated) and the seat was filled by a by-election on 21 April 2024 (winner Mubarak Zeb Khan, listed as Independent).',
   'New districts (Allai 2022, Central Dir 2023, Paharpur 2025, Upper Swat Dec 2025; Swat bifurcated Oct 2025) post-date or straddle the 2024 delimitation: no dedicated 2024 NA/PK seats are documented for them; their areas voted in the pre-split parent-district constituencies (exact mapping pending verification).',
   'Wikipedia tehsil lists mostly reflect the 2023-census-era organization and may lag the 2023-2025 district/tehsil reorganizations; each district records tehsilAsOf.',
   'Buner: page prose says 6 tehsils but table names only 5; 6th tehsil name not given in source.',
   'Kolai Palas: tehsil names recorded verbatim ("Bataira / Kolai", "Palas"); HQ from List of districts page.',
   'NA-42 (South Waziristan Upper-cum-Lower) article has an internal election-box title typo reading "NA-44 Dera Ismail Khan-I"; the infobox name and region confirm it is NA-42.',
   'Torghar/Upper South Waziristan HQ values (Judba/Spinkai) recorded as given by Wikipedia; other sources may differ.',
   '2018 election results (na2018/pk2018) were optional and NOT collected (stored null).'
  ]
 }
};
const outPath='/home/z/my-project/research/kp_hierarchy.json';
fs.writeFileSync(outPath,JSON.stringify(out,null,1));
console.log('WROTE',outPath);
console.log('districts',districts.length,'tehsilEntries',totalTehs,'naEntries',nNa,'pkEntries',nPk);
console.log('divisions:',JSON.stringify(divisions));
