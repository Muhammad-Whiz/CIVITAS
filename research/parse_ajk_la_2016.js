// Parse 2016 (and fallback) election boxes from cached AJK LA constituency pages.
const fs = require('fs');
const path = require('path');
const CACHE = path.join(__dirname, 'cache');

const files = fs.readdirSync(CACHE).filter(f => /^LA-\d+_.*\.txt$/.test(f)).sort((a,b)=>{
  const na=parseInt(a.match(/^LA-(\d+)/)[1]), nb=parseInt(b.match(/^LA-(\d+)/)[1]);
  return na-nb;
});

function field(infobox, key){ // crude infobox field grab
  const re = new RegExp('\\|\\s*'+key+'\\s*=\\s*([^\\n]*(?:\\n(?!\\|)[^\\n]*)*)');
  const m = infobox.match(re);
  return m ? m[1].trim() : '';
}

const DIST_MAP = [
  [/Mirpur District/i, 'Mirpur'],
  [/Bhimber District/i, 'Bhimber'],
  [/Kotli District/i, 'Kotli'],
  [/Bagh District/i, 'Bagh'],
  [/Haveli District/i, 'Haveli'],
  [/Poonch District/i, 'Poonch (AJK)'],
  [/Sudhanoti District|Sudhnoti District/i, 'Sudhnoti'],
  [/Neelum District/i, 'Neelum'],
  [/Muzaffarabad District/i, 'Muzaffarabad'],
  [/Hattian Bala District/i, 'Hattian Bala'],
];

function parseBlock(block){
  // winner
  const w = block.match(/\{\{Election box winning candidate with party link[\s\S]*?\}\}/);
  if(!w) return null;
  const get = (tpl, k) => { const m = tpl.match(new RegExp('\\|\\s*'+k+'\\s*=\\s*([^|}]*)(?=[|}])')); return m ? m[1].trim() : ''; };
  const winParty = get(w[0],'party'), winCand = get(w[0],'candidate'), winVotes = get(w[0],'votes');
  // runner-up = first plain candidate box after winner
  const after = block.slice(w.index + w[0].length);
  const r = after.match(/\{\{Election box candidate( with party link)?[\s\S]*?\}\}/);
  let run=null;
  if(r){
    const rp=get(r[0],'party'), rc=get(r[0],'candidate'), rv=get(r[0],'votes');
    if(rc) run={name:rc.replace(/\[\[|\]\]/g,'').split('|')[0], party:rp||null, votes: rv&&/^\d+$/.test(rv)?parseInt(rv):null};
  }
  return {winParty, winCand: winCand.replace(/\[\[|\]\]/g,'').split('|')[0], winVotes: winVotes&&/^\d+$/.test(winVotes)?parseInt(winVotes):null, run};
}

const out=[];
for(const f of files){
  const txt = fs.readFileSync(path.join(CACHE,f),'utf8');
  const num = parseInt(f.match(/^LA-(\d+)/)[1]);
  const title = (txt.match(/\|\s*name\s*=\s*([^\n]+)/)||[])[1] || f.replace('.txt','');
  const infobox = txt.slice(0, txt.indexOf('}}')+2);
  const districts=[];
  const dfield = field(infobox,'district');
  const catAll = txt.match(/\[\[Category:[^\]]+\]\]/g)||[];
  const distText = dfield + ' ' + catAll.join(' ');
  for(const [re,name] of DIST_MAP){ if(re.test(distText) && !districts.includes(name)) districts.push(name); }
  const refugee = /Jammu|Valley/i.test(title);
  // section for 2016
  const secRe = /(?:==|===)\s*Election[s]?\s*2016\s*(?:==|===)([\s\S]*?)(?=(?:==|===)\s*Election|\{\{reflist|\[\[Category:|$)/i;
  const m = txt.match(secRe);
  const rec = {file:f, num, title:title.trim(), districts: refugee?[]:districts, has2016: !!m};
  if(m){ rec.box = parseBlock(m[1]); const bt = m[1].match(/title=\[\[[^\]]*\]\]:?\s*([^<\n{]*)/); rec.boxTitle = bt? bt[1].trim():null; }
  // turnout
  if(m){ const t = m[1].match(/\{\{Election box turnout\|votes=(\d+)/); rec.turnout = t?parseInt(t[1]):null; }
  out.push(rec);
}
fs.writeFileSync(path.join(__dirname,'cache','ajk2016_parsed.json'), JSON.stringify(out,null,1));
console.log('files:', out.length);
out.forEach(r=>console.log(r.num, r.title, '| D:', r.districts.join(','), '|2016:', r.has2016? (r.box? `${r.box.winCand} (${r.box.winParty}) ${r.box.winVotes||'-'} | boxTitle: ${r.boxTitle}`:'NOBOX'):'NO SECTION'));
