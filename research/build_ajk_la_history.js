// CIVITAS Task 2b — build ajk_la_history.json from fetched sources (no UI code).
// Sources: Wikipedia election + constituency pages (cache/), AJK Assembly official
// former-members lists, Dawn 2006 seat-wise results, PakiMag 2011 quick results.
const fs = require('fs');
const path = require('path');
const CACHE = p => path.join(__dirname, p);

const SRC = {
  wiki2001: 'https://en.wikipedia.org/wiki/2001_Azad_Kashmiri_general_election',
  wiki2006: 'https://en.wikipedia.org/wiki/2006_Azad_Kashmiri_general_election',
  wiki2011: 'https://en.wikipedia.org/wiki/2011_Azad_Kashmiri_general_election',
  wiki2016: 'https://en.wikipedia.org/wiki/2016_Azad_Kashmiri_general_election',
  official: 'http://ajkassembly.gok.pk/former-members',
  dawn2006: 'https://www.dawn.com/news/201154',
  pakimag2011: 'https://www.pakimag.com/misc/azad-kashmir-election-results-2011.html',
  epLa18: 'https://www.electionpakistani.com/azad-kashmir/LA-18.html',
};
const wikiURL = t => 'https://en.wikipedia.org/wiki/' + t.replace(/ /g, '_').replace(/&/g, '%26');

/* ---------------- 2001: official AJK Assembly member list 2001-2006 ---------------- */
function parseOfficialSections(){
  const txt = fs.readFileSync(CACHE('extcache/ajkassembly_former_members.txt'), 'utf8');
  let cur = null, cells = [];
  const blocks = {};
  const flush = () => { if (cur){ blocks[cur] = blocks[cur] || []; if (cells.length) blocks[cur].push(cells); } cells = []; };
  for (const line of txt.split('\n')){
    for (const k of ['2001 to 2006','2006 to 2011','2011 to 2016','2016 to 2021'])
      if (line.includes('List of Members') && line.includes(k)) { flush(); cur = k; }
    if (/List of Members (1975|1985|1990|1996)/.test(line)) { flush(); cur = null; }
    if (/^\|/.test(line)) cells.push(line.replace(/^\|\s*/, '').replace(/\s+$/, ''));
    else if (/ROW/.test(line)) flush();
  }
  flush();
  const out = {};
  for (const [k, bs] of Object.entries(blocks)){
    out[k] = bs
      .map(c => c.length >= 3 ? { name: c[1], constituency: c[2] } : { name: c[0], constituency: c[1] })
      .filter(r => !/^(S\.No|Sr#|Name|Constituency)/.test(r.name));
  }
  return out;
}
const OFFICIAL = parseOfficialSections();

/* ---------------- 2006: Dawn seat-wise successful candidates ---------------- */
const PARTY06 = { MC:'All Jammu and Kashmir Muslim Conference', PPAJK:'Pakistan Peoples Party',
  PML:'People\'s Muslim League', Ind:'Independent', MQM:'Muttahida Qaumi Movement – London',
  JKPP:'Jammu Kashmir Peoples Party' };
const SEATS06 = [
 ['LA 1','Mirpur I'],['LA 2','Mirpur II'],['LA 3','Mirpur III'],['LA 4','Mirpur IV'],
 ['LA 5','Bhimber I'],['LA 6','Bhimber II'],['LA 7','Bhimber III'],
 ['LA 8','Kotli I'],['LA 9','Kotli II'],['LA 10','Kotli III'],['LA 11','Kotli IV'],['LA 12','Kotli V'],
 ['LA 13','Bagh I'],['LA 14','Bagh II'],['LA 15','Bagh III'],['LA 16','Bagh IV'],
 ['LA 17','Poonch I'],['LA 18','Poonch II'],['LA 19','Poonch III'],['LA 20','Poonch IV'],
 ['LA 21','Sudhnoti I'],['LA 22','Sudhnoti II'],['LA 23','Neelum I'],
 ['LA 24','Muzaffarabad I'],['LA 25','Muzaffarabad II'],['LA 26','Muzaffarabad III'],
 ['LA 27','Muzaffarabad IV'],['LA 28','Muzaffarabad V'],['LA 29','Muzaffarabad VI'],
 ['LA 30','Jammu and others I'],['LA 31','Jammu and others II'],['LA 32','Jammu and others III'],
 ['LA 33','Jammu and others IV'],['LA 34','Jammu and others V'],['LA 35','Jammu and others VI'],
 ['LA 36','Valley I'],['LA 37','Valley II'],['LA 38','Valley III'],['LA 39','Valley IV'],
 ['LA 40','Valley V'],['LA 41','Valley VI'],
];
function parseDawn2006(){
  const txt = fs.readFileSync(CACHE('extcache/dawn_2006_results.txt'), 'utf8');
  const i = txt.indexOf('successful candidates');
  const seg = txt.slice(i, i + 6000).replace(/\n/g, ' ');
  const parts = seg.split(';').filter(p => /\bLA\s*\d+\b/.test(p));
  const rows = [];
  for (const part of parts){
    const num = part.match(/\bLA\s*(\d+)/);
    if (!num) continue;
    const n = parseInt(num[1]);
    const seat = SEATS06.find(s => parseInt(s[0].slice(3)) === n);
    const rest = part.replace(/^\s*LA\s*\d+\s*,\s*/, '').trim();
    const m = rest.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
    let seatName = seat ? seat[1] : null, winner = null, party = null;
    if (m){
      party = m[2].trim();
      let head = m[1].trim();
      if (seatName){
        const esc = seatName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*');
        const re = new RegExp('^' + esc + '\\s*', 'i');
        if (re.test(head)) head = head.replace(re, '').trim();
        else { // tolerate comma-less joins: strip leading seat words
          const words = seatName.split(/\s+/);
          for (let w = 0; w < words.length; w++){
            if (head.toLowerCase().startsWith(words[w].toLowerCase())) head = head.slice(words[w].length).trim();
            else break;
          }
        }
      }
      winner = head.replace(/\s+/g, ' ').trim();
    } else {
      winner = rest.replace(/\s+/g, ' ').trim() || null; // e.g. "polling cancelled"
    }
    rows.push({ n, constituency: seat ? `${seat[0].replace('LA ','LA ')}, ${seat[1]}` : `LA ${n}`, winner, party: party ? (PARTY06[party] || party) : null, rawParty: party });
  }
  return rows;
}
const DAWN06 = parseDawn2006();

/* ---------------- 2011: PakiMag quick result (winners, parties, votes, runner-ups) ---------------- */
// Transcribed verbatim from https://www.pakimag.com/misc/azad-kashmir-election-results-2011.html ("Quick Result" table).
const R11 = [
 { seat:'LA-1 (MIRPUR-1)',      w:['Muhammad Afsar Shahid','PPP',13974],      r:['Ch. Masood Adovcate','Independent',12757] },
 { seat:'LA-2 (MIRPUR-2)',      w:['Ch.Majeed','PPP',18376],                  r:['Sarfraz Khan','PML(N)',10862] },
 { seat:'LA-4 (MIRPUR-4)',      w:['Ch. Arshid Hussain','PPP',18528],         r:['Mrs. Avina Rukhsar','Independent',17404] },
 { seat:'LA-5 (BHIMBER-1)',     w:['Ch. Pervaz Ashraf','PPP',18801],          r:['M. Shafique Jarral','MC',15302] },
 { seat:'LA-7 (BHIMBER-3)',     w:['Ch. Tariq Farooq','PML(N)',31839],        r:['Ch. Anwar-ul-Haq','PPP',25876] },
 { seat:'LA-8 (KOTLI-1)',       w:['Malik Muhammad Nawaz Khan','MC',24405],   r:['Malik Muhammad yousaf','PPP',19966] },
 { seat:'LA-9 (KOTLI-2)',       w:['Javid Iqbal Budhanvi','PPP',29249],       r:['Sardar M, Farooq Khan','PML(N)',19791] },
 { seat:'LA-10 (KOTLI-3)',      w:['Raja Naseer Ahmed Khan','PML(N)',25321],  r:['Sardar M. Bashir Pehlwan','PPP',24388] },
 { seat:'LA-12 (KOTLI-5)',      w:['Muhammad Matloob Inqlabi','PPP',36221],   r:['Raja Nisar Ahmed Khan','PML(N)',20723] },
 { seat:'LA-13 (BAGH-1)',       w:['Sardar Attique Ahmed Khan','MC',20440],   r:['Muhammad latif Khaleeq','Jamat-e-Islami',16463] },
 { seat:'LA-14 (BAGH-2)',       w:['Sardar Qamar-uz-Zaman Khan','PPP',24755], r:['Col (r) M. Naseem Khan','Independent',12984] },
 { seat:'LA-15 (BAGH-3)',       w:['Sardar Mir Akber Khan','MC',17795],       r:['Zia Qamar','PPP',15659] },
 { seat:'LA-18 (SUNDHNOTI & POONCH-2)', w:['Sardar Ghulam Sadiq Khan','PPP',18652], r:['Sardar Khan Bhahadur Khan','Pml(N)',16608] },
 { seat:'LA-19 (SUNDHNOTI & POONCH-3)', w:['Sardar Muhammad Yaqoob Khan','PPP',27655], r:['Sardar Khalid Ibrahim','JKPP',17354] },
 { seat:'LA-20 (SUNDHNOTI & POONCH-4)', w:['Siab Khalid','MC',15210],           r:['Muhammad Iqbal','JKPP',13431] },
 { seat:'LA-21 (SUNDHNOTI & POONCH-5)', w:['Muhammad Najeeb Naqi','PML(N)',16924], r:['Sardar Muhammad Hussain Khan','PPP',16777] },
 { seat:'LA-22 (SUNDHNOTI & POONCH-6)', w:['AkhtarHussain Rabani','PPP',21702], r:['Sardar Farooq Ahmed Tahir','MC',21336] },
 { seat:'LA-23 (NEELUM-1)',     w:['Abdul Waheed','PPP',23168],               r:['Shah Ghulam Qadir','PMl(N)',20049] },
 { seat:'LA-24 (MUZAFFARABAD-1)', w:['Sardar M. Javid','PPP',14698],          r:['Mrs. Noreen Arif','PML(N)',11550] },
 { seat:'LA-25 (MUZAFFARABAD-2)', w:['Syed Bazil Ali Naqvi','PPP',13398],     r:['Ch. Shehzad Mehmood','Independent',9661] },
 { seat:'LA-26 (MUZAFFARABAD-3)', w:['Raja Muhammad Farooq Haider Khan','PML(N)',13362], r:['Khawaja Farooq','PPP',11786] },
 { seat:'LA-27 (MUZAFFARABAD-4)', w:['Chaudhary Latif Akber','PPP',23486],    r:['Raja Abdul Qayyum Khan','PML(N)',17934] },
 { seat:'LA-28 (MUZAFFARABAD-5)', w:['Raja Muhammad Farooq Haider Khan','PML(N)',24909], r:['Muhammad Ashfaq Zafar','PPP',24333] },
 { seat:'LA-29 (MUZAFFARABAD-6)', w:['Chaudhary Muhammad Rashid','PPP',25201], r:['Dewan Ali Chughtai','MC',16205] },
 { seat:'LA-32 (JAMMU & OTHERS-3)', w:['Muhammad Ishaq','PML(N)',24590],      r:['Ch. Shoukat Ali','PPP',18213] },
 { seat:'LA-33 (JAMMU & OTHERS-4)', w:['Chaudhary Muhammad Hussain','Independent',15115], r:['Miam Muhammad Rashid','PML(N)',14568] },
 { seat:'LA-34 (JAMMU & OTHERS-5)', w:['Muhammad Akber Chaudhary','Independent',17705], r:['Javed Akhtar','PML(N)',14998] },
 { seat:'LA-38 (KASHMIR VALLEY-3)', w:['Syed Shoukat Ali Shah','PML(N)',1228], r:['S. Muhammad Shah','PPP',722] },
 { seat:'LA-39 (KASHMIR VALLEY-4)', w:['Azhar Hussain Gillani','PPP',1397],   r:['Alhaj Zaffar Ali Magri','PML(N)',406] },
 { seat:'LA-40 (KASHMIR VALLEY-5)', w:['Abdul Salam Butt','PPP',1800],        r:['Bashir Ahmed','PML(N)',1074] },
];
const P11 = { 'PPP':'Pakistan Peoples Party', 'PML(N)':'Pakistan Muslim League (N)', 'MC':'All Jammu and Kashmir Muslim Conference',
  'Independent':'Independent', 'JKPP':'Jammu Kashmir Peoples Party', 'Jamat-e-Islami':'Jamaat-e-Islami (Pakistan)',
  'Pml(N)':'Pakistan Muslim League (N)', 'PMl(N)':'Pakistan Muslim League (N)' };

// 2011 seats known only from the official AJK Assembly 2011-16 member list
const OFF11 = [
 { n:3,  name:'Barrister Sultan Mahmood Chaudhry', seat:'LA-3 (MIRPUR-3)', dist:['Mirpur'] },
 { n:6,  name:'Ali Shan Chaudhry', seat:'LA-6 (BHIMBER-2)', dist:['Bhimber'] },
 { n:11, name:'Ch. Muhammad Yaseen', seat:'LA-11 (KOTLI-4)', dist:['Kotli'] },
 { n:16, name:'Faisal Mumtaz Rathore', seat:'LA-16 (BAGH-4)', dist:['Haveli'] },
 { n:17, name:'Ch. Muhammad Yasin Gulshan', seat:'LA-17 (SUNDHNOTI & POONCH-1)', dist:['Poonch (AJK)'] },
 { n:30, name:'Muhammad Tahir Khokhar', seat:'LA-30 (JAMMU & OTHERS-1)', dist:null, party:'Muttahida Qaumi Movement – London' },
 { n:31, name:'Chaudhry Muhammad Ismail', seat:'LA-31 (JAMMU & OTHERS-2)', dist:null },
 { n:35, name:'Raja Muhammad Siddique', seat:'LA-35 (JAMMU & OTHERS-6)', dist:null },
 { n:36, name:'Muhammad Saleem Butt', seat:'LA-36 (KASHMIR VALLEY-1)', dist:null },
 { n:41, name:'Abdul Majid Khan', seat:'LA-41 (KASHMIR VALLEY-6)', dist:null },
];

/* ---------------- 2016: Wikipedia constituency-page election boxes ---------------- */
function build2016(){
  const parsed = JSON.parse(fs.readFileSync(CACHE('cache/ajk2016_parsed.json'), 'utf8'));
  const rows = [];
  for (const p of parsed){
    if (!p.has2016 || !p.box) continue;
    const title = p.title.replace(/\}\}/g,'').trim();
    const boxTitle = (p.boxTitle || '').replace(/\}\}/g,'').trim();
    const b = p.box;
    const note = [];
    if (boxTitle && boxTitle.replace(/\s+/g,'').toLowerCase() !== title.replace(/\s+/g,'').toLowerCase())
      note.push(`listed as “${boxTitle}” (pre-2020 delimitation numbering) in the 2016 source`);
    if (title === 'LA-3 Mirpur-III') note.push('Ch. Muhammad Saeed won the 2016 general election; Sultan Mahmood Chaudhry later won this seat in a by-election (AJK Assembly 2016–21 list, appended by-election row)');
    if (title === 'LA-19 Poonch & Sudhnoti-II') note.push('AJK Assembly 2016–21 list shows Sardar Amir Altaf Khan, who won a later by-election for this seat (Dawn: “PML-N’s Amir Altaf bags LA-18 seat … by-election”); electionpakistani.com 2016 page confirms Khan Bahadur Khan as the 2016 general-election winner');
    if (title === 'LA-21 Poonch & Sudhnoti-IV') note.push('AJK Assembly 2016–21 list shows Sardar Hassan Ibrahem, who won a later by-election for this seat (appended by-election row)');
    rows.push({
      constituency: title, election: '2016', region: 'AJK',
      district: p.districts.length ? p.districts : null,
      winner: { name: b.winCand, party: b.winParty },
      votes: b.winVotes,
      runnerUp: b.run ? { name: b.run.name, party: b.run.party, votes: b.run.votes } : null,
      source: wikiURL(title),
      confidence: 'A',
      note: note.length ? note.join('; ') : null,
    });
  }
  return rows;
}

/* ---------------- assemble ---------------- */
function districtFor2006or2011(n, year){
  const d = { mirpur:['Mirpur'], bhimber:['Bhimber'], kotli:['Kotli'], bagh:['Bagh'] };
  if (n >= 1 && n <= 4) return ['Mirpur'];
  if (n >= 5 && n <= 7) return ['Bhimber'];
  if (n >= 8 && n <= 12) return ['Kotli'];
  if (n >= 13 && n <= 15) return ['Bagh'];
  if (n === 16) return year === '2011' ? ['Haveli'] : ['Bagh'];
  if (n >= 17 && n <= 20) return ['Poonch (AJK)'];
  if (n === 21 || n === 22) return ['Sudhnoti'];
  if (n === 23) return ['Neelum'];
  if (n >= 24 && n <= 27) return ['Muzaffarabad'];
  if (n === 28 || n === 29) return year === '2011' ? ['Muzaffarabad','Hattian Bala'] : ['Muzaffarabad'];
  return null;
}
function districtFor2001(constituency){
  const c = constituency.toUpperCase();
  if (/MIRPUR/.test(c)) return ['Mirpur'];
  if (/BHIMBER/.test(c)) return ['Bhimber'];
  if (/KOTLI/.test(c)) return ['Kotli'];
  if (/BAGH/.test(c)) return ['Bagh'];
  if (/POONCH-(I|II|III|IV|1|2|3|4)$/.test(c.replace('SUDHNOTI & ',''))) return ['Poonch (AJK)'];
  if (/SUDHNOTI & POONCH-(V|VI|5|6)$/.test(c)) return ['Sudhnoti'];
  if (/MUZAFFARABAD/.test(c)) return ['Muzaffarabad'];
  return null;
}

const rows = [];

// 2001 — official AJK Assembly list (LA-I..LA-XL)
for (const r of OFFICIAL['2001 to 2006']) {
  if (!/^LA[- ]/i.test(r.constituency)) continue; if (/By Election/i.test(r.constituency)) continue;
  const party = /LA-III Mirpur-1II/i.test(r.constituency) ? 'Pakistan Peoples Party'
    : /LA-IX Kotli-II/i.test(r.constituency) ? 'All Jammu and Kashmir Muslim Conference' : null;
  rows.push({
    constituency: r.constituency, election: '2001', region: 'AJK',
    district: districtFor2001(r.constituency),
    winner: { name: r.name, party },
    votes: null, runnerUp: null,
    source: SRC.official,
    confidence: party ? 'A' : 'A',
    note: party ? 'Party per Wikipedia 2001 election infobox (party leader and leader\'s seat)' : null,
  });
}

// 2006 — Dawn seat-wise list
for (const d of DAWN06){
  const n = d.n;
  const note = [];
  if (n === 33){
    rows.push({ constituency: 'LA 33, Jammu and others IV', election:'2006', region:'AJK', district:null,
      winner:{ name:'Chaudhry Muhammad Saddique', party:'All Jammu and Kashmir Muslim Conference' },
      votes:null, runnerUp:null, source:SRC.official, confidence:'B',
      note:'Polling in this constituency was cancelled on 11 July 2006 and held days later; Wikipedia (2006 election page) states AJKMC won it; winner name from AJK Assembly official 2006–11 member list.' });
    continue;
  }
  if (n === 28) note.push('Sahibzada Ishaq Zaffar died in office (September 2006); Raja Muhammad Farooq Haider Khan won the subsequent by-election (AJK Assembly 2006–11 list).');
  if (n === 9) note.push('AJK Assembly official list records him as Muhammad Naeem Khan.');
  if (n === 34) note.push('AJK Assembly official list records him as Muhammad Akbar Chaudhry (same MLA, Chaudhary Mohammad Akbar Ibrahim).');
  if (n === 14) note.push('AJK Assembly official list records him as Raja Muhammad Nasim Khan.');
  if (n === 24) note.push('AJK Assembly official list records her as Begum Noreen Arif.');
  rows.push({ constituency: d.constituency, election:'2006', region:'AJK', district: districtFor2006or2011(n,'2006'),
    winner:{ name: d.winner, party: d.party }, votes:null, runnerUp:null, source:SRC.dawn2006,
    confidence:'A', note: note.length ? note.join(' ') : null });
}

// 2011 — PakiMag quick results + official-list-only seats
for (const r of R11){
  const n = parseInt(r.seat.match(/LA-(\d+)/)[1]);
  const note = [];
  if (n === 19) note.push('AJK Assembly 2011–16 list shows Farzana Ahmed for this seat — likely by-election successor (unmarked); PakiMag (26 June 2011) recorded Sardar Muhammad Yaqoob Khan as the election winner.');
  if (n === 26) note.push('Won both LA-26 (Muzaffarabad-III) and LA-28 (Muzaffarabad-V) per Wikipedia 2011 infobox; retained LA-28, and Syed Iftikhar Ali Gillani entered LA-26 later (AJK Assembly 2011–16 list).');
  if (n === 28) note.push('Won both LA-26 and LA-28; retained LA-28 (Wikipedia 2011 infobox lists both seats).');
  rows.push({ constituency: r.seat, election:'2011', region:'AJK', district: districtFor2006or2011(n,'2011'),
    winner:{ name:r.w[0], party:P11[r.w[1]] || r.w[1] }, votes:r.w[2],
    runnerUp:{ name:r.r[0], party:P11[r.r[1]] || r.r[1], votes:r.r[2] },
    source:SRC.pakimag2011, confidence:'A', note: note.length ? note.join(' ') : null });
}
for (const o of OFF11){
  const note = o.party ? 'Winner name from AJK Assembly 2011–16 member list; MQM affiliation per Wikipedia 2011 election infobox (leader Tahir Khokhar, seat Jammu & Others-I).'
    : 'Winner name from AJK Assembly 2011–16 member list; party and votes not stated in fetched sources.';
  rows.push({ constituency:o.seat, election:'2011', region:'AJK', district:o.dist,
    winner:{ name:o.name, party:o.party || null }, votes:null, runnerUp:null,
    source:SRC.official, confidence:'A', note });
}

// 2016 — Wikipedia constituency pages
rows.push(...build2016());

/* ---------------- meta ---------------- */
const byElection = {};
for (const r of rows) byElection[r.election] = (byElection[r.election] || 0) + 1;

const wikiPages = JSON.parse(fs.readFileSync(CACHE('cache/ajk2016_parsed.json'),'utf8')).map(p => wikiURL(p.title));

const out = {
  meta: {
    title: 'AJK LA winners 2001-2016',
    retrieved: '2026-12-19',
    policy: 'Real winners only. null when not found — never invented.',
    sources: [
      { name: 'Wikipedia — 2001 Azad Kashmiri general election', url: SRC.wiki2001, usedFor: 'party totals, PM transition, leaders\' seats' },
      { name: 'Wikipedia — 2006 Azad Kashmiri general election', url: SRC.wiki2006, usedFor: 'party totals, PM transition, LA-33 postponed-poll note' },
      { name: 'Wikipedia — 2011 Azad Kashmiri general election', url: SRC.wiki2011, usedFor: 'party totals, PM transition, MQM leader seat, LA-26+LA-28 double win' },
      { name: 'Wikipedia — 2016 Azad Kashmiri general election', url: SRC.wiki2016, usedFor: 'party totals, PM transition' },
      { name: 'Wikipedia — AJK Legislative Assembly constituency pages LA-1 to LA-45 (45 pages, 2016 election boxes with votes)', url: wikiPages[0], usedFor: '2016 constituency-level results (winner, votes, runner-up)', pages: wikiPages },
      { name: 'Azad Jammu & Kashmir Legislative Assembly — Former Members (official lists 2001–06, 2006–11, 2011–16, 2016–21)', url: SRC.official, usedFor: '2001 winners (names); cross-check of 2006/2011/2016 winners; by-election info' },
      { name: 'Dawn, 13 July 2006 — "Ruling MC secures 20 seats, AJKPP 7: Manipulation of results alleged" (seat-wise successful candidates; source cited by Wikipedia\'s 2006 page)', url: SRC.dawn2006, usedFor: '2006 constituency-level winners with parties' },
      { name: 'Paki Mag — "Azad Kashmir Election Results 2011" (Quick Result table, 26 June 2011)', url: SRC.pakimag2011, usedFor: '2011 constituency-level winners, parties, votes, runner-ups' },
      { name: 'electionpakistani.com — LA 18 Poonch Hajira AJK Election Result 2016', url: SRC.epLa18, usedFor: 'resolving the 2016 LA-18/19 winner (Khan Bahadur Khan) vs official-list by-election successor (Amir Altaf)' },
    ],
    counts: { rows: rows.length, byElection },
    numbering: 'Constituency numbering changed between cycles: 2001 used 40 seats (LA-I–XL, no separate Neelum seat); 2006 and 2011 used 41 seats (LA-1–41, identical numbering); 2016 used a redrawn 41-seat scheme; the current Wikipedia titles (LA-1–LA-45, 33 AJK + 12 refugee seats) date from the 2020 delimitation. Each election\'s rows keep the labels its own source uses.',
    districtMapping: 'Platform AJK districts (admin_hierarchy.json): Muzaffarabad, Neelum, Hattian Bala, Bagh, Haveli, Poonch (AJK), Sudhnoti, Kotli, Mirpur, Bhimber. Refugee seats (Jammu & Others / Kashmir Valley) have district null. Districts follow each source\'s seat labels; for the Poonch & Sudhnoti group I–IV = Poonch (AJK) and V–VI/VII = Sudhnoti per Dawn\'s 2006 seat naming; LA-16 Bagh-IV (Forward Kahuta) mapped to Haveli for 2011 (Haveli District created 2009) and Bagh for 2001/2006; LA-28/29 (2011) additionally tagged Hattian Bala (Chukar/Leepa areas, districts created 2009) per successor constituencies LA-32/LA-33.',
    notes: [
      '2001: winners are the members in the official AJK Assembly 2001–2006 list (July 2001 general election). Parties were not stated in fetched sources except the two leader seats (LA-III PPP, LA-IX MC per Wikipedia infobox).',
      '2006: winner names/parties from Dawn\'s complete seat-wise list, which matches Wikipedia\'s 2006 party totals exactly (MC 20, PPP/PPAJK 7, PML 4, Ind 6, JKPP 1, MQM 2).',
      '2011: winner names cross-verified against the official AJK Assembly 2011–16 list; PakiMag is a secondary aggregator but is contemporaneous (26 June 2011). Wikipedia\'s 2011 party totals (PPP 21, PML(N) 10, MC 4, MQM 2, Ind 3) include seats whose winners are only in the official list.',
      '2016: winner names cross-verified against the official AJK Assembly 2016–21 list; where the official list differs, it reflects by-election successors, noted per row. Wikipedia\'s 2016 party totals (PML(N) 31, PPP 3, PTI 2, AJKMC 3, JKPP 1, Ind 1) match the 41 harvested rows exactly.',
      'By-election successors are NOT listed as election winners anywhere in this file.',
    ],
    gaps: [
      '2016: no 2016 result stated under current titles LA-10 Kotli-III, LA-20 Poonch & Sudhnoti-III, LA-26 Neelum-II and LA-30 Muzaffarabad-IV (seats created/reshaped by the 2020 delimitation; their 2016-era predecessor results are recorded under other current constituencies).',
      '2011: polling postponed in LA-37 (Kashmir Valley-2) — no winner (Wikipedia 2011 page and blank row in official list).',
      '2006: polling cancelled in LA 33 (Jammu and others IV) on election day; result included from official list + Wikipedia prose (confidence B).',
      '2001: no seat-wise votes or runner-ups found in fetched sources; parties unknown for 38 of 40 seats.',
      'Reserved seats (women, ulema, technocrats, overseas) are out of scope: no constituency.',
    ],
    ajkPremiers: [
      { name: 'Sultan Mehmood Chaudhry', party: 'Pakistan Peoples Party', from: null, until: '2001-07', source: SRC.wiki2001, confidence: 'A', note: 'Incumbent PM defeated at the 2001 election (infobox before_election/before_party).' },
      { name: 'Sikandar Hayat Khan', party: 'All Jammu and Kashmir Muslim Conference', from: '2001-07', until: '2006-07', source: SRC.wiki2001, confidence: 'A', note: 'Elected PM after the 2001 election; successor Attique Ahmed Khan elected PM after the 2006 election.' },
      { name: 'Attique Ahmed Khan', party: 'All Jammu and Kashmir Muslim Conference', from: '2006-07', until: '2011-07', source: SRC.wiki2006, confidence: 'A', note: 'Elected PM after the 2006 election (35 votes vs 8 for Ishaq Zaffar); succeeded by Chaudhry Abdul Majid after 2011.' },
      { name: 'Chaudhry Abdul Majid', party: 'Pakistan Peoples Party', from: '2011-07', until: '2016-07', source: SRC.wiki2011, confidence: 'A', note: 'Elected PM after the 2011 election (35 votes vs 11 for Farooq Haider); succeeded by Raja Farooq Haider after 2016.' },
      { name: 'Raja Farooq Haider', party: 'Pakistan Muslim League (N)', from: '2016-07', until: null, source: SRC.wiki2016, confidence: 'A', note: 'Elected PM 31 July 2016 after the 2016 election.' },
    ],
  },
  rows,
};

const OUT = '/home/z/my-project/public/data/research/ajk_la_history.json';
JSON.parse(JSON.stringify(out)); // validate serializable
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
console.log('WROTE', OUT, 'rows:', rows.length, 'byElection:', JSON.stringify(byElection));
console.log('official sections parsed:', Object.entries(OFFICIAL).map(([k,v]) => k+':'+v.length).join(', '));
console.log('dawn2006 rows:', DAWN06.filter(d=>d.winner).length, 'missing winner:', DAWN06.filter(d=>!d.winner).map(d=>d.n).join(','));
