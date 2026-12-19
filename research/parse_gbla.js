// Parse GBLA 1..24 winners from cached 2020 election page
const fs = require('fs');
const t = fs.readFileSync(__dirname + '/wiki_cache/2020_Gilgit-Baltistan_Assembly_election.txt', 'utf8');

const start = t.indexOf('=== By Constituency ===');
const end = t.indexOf('== Notes ==', start);
const seg = t.slice(start, end);

// Split rows by |- and find constituency cells ![[GBA-n ...
const rows = seg.split('|-');
const seats = [];
for (const row of rows) {
  const m = row.match(/!\s*\[\[GBA-(\d+)\s+([^\|\]]+)\|[^\]]+\]\]/);
  if (!m) continue;
  const num = parseInt(m[1], 10);
  const cname = m[2].trim();
  // District: first bold district label in row or nearest preceding rowspan cell — instead track via full table order
  // winner: first '''[[...]]''' bold link after constituency cell
  const after = row.slice(m.index);
  const wm = after.match(/\|\s*'''\[\[([^\|\]]+)(?:\|[^\]]+)?\]\]\s*'''/);
  const winnerName = wm ? wm[1].replace(/ \(.*?\)/g, '').trim() : null;
  // party: party color template or hex background followed by party link
  const pm = after.match(/\[\[(Pakistan Peoples Party|Pakistan Tehreek-e-Insaf|Pakistan Muslim League \(N\)|Pakistan Muslim League \(Q\)|Majlis Wahdat-e-Muslimeen|Balawaristan National Front \(Naji\)|Jamiat Ulema-e-Islam \(F\)|Independent politician|Islami Tehreek Pakistan)[^\]]*\]\]/);
  let party = pm ? pm[1] : null;
  if (party === 'Independent politician') party = 'Independent';
  seats.push({ num, cname, winnerName, party });
}
seats.sort((a, b) => a.num - b.num);
console.log('parsed seats:', seats.length);
for (const s of seats) console.log(s.num, s.cname, '|', s.winnerName, '|', s.party);
fs.writeFileSync(__dirname + '/gbla_2020_parsed.json', JSON.stringify(seats, null, 2));
