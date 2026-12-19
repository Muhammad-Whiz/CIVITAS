// Build /home/z/my-project/public/data/research/gb_gbla_history.json
// Task 2c — GBLA (Gilgit-Baltistan Legislative Assembly) winners 2009 & 2015.
// Sources: Wikipedia 2009/2015 GBLA election articles + GBA-1..GBA-24 constituency articles.
// Policy: real winners only; null when not found; nothing invented.
const fs = require('fs');

const OUT = '/home/z/my-project/public/data/research/gb_gbla_history.json';

const WIKI = 'https://en.wikipedia.org/wiki/';
const SRC_2009 = WIKI + '2009_Gilgit-Baltistan_Assembly_election';
const SRC_2015 = WIKI + '2015_Gilgit-Baltistan_Assembly_election';
const SRC_CM = WIKI + 'Chief_Minister_of_Gilgit-Baltistan';

// Party names exactly as Wikipedia article titles state them.
const PPP = 'Pakistan Peoples Party';
const PMLN = 'Pakistan Muslim League (N)';
const PMLQ = 'Pakistan Muslim League (Q)';
const JUIF = 'Jamiat Ulema-e-Islam (F)';
const MQM = 'Muttahida Qaumi Movement';
const PTI = 'Pakistan Tehreek-e-Insaf';
const ITP = 'Islami Tehreek Pakistan';
const MWM = 'Majlis Wahdat-e-Muslimeen';
const AWP = 'Awami Workers Party';
const JI = 'Jamaat-e-Islami Pakistan';
const IND = 'Independent';

// Platform districts per public/data/admin_hierarchy.json regions.GB.districts
const D = {
  g1: ['Gilgit'], nagar: ['Nagar'], hunza: ['Hunza'],
  skardu: ['Skardu'], kharmang: ['Kharmang'], shigar: ['Shigar'],
  astore: ['Astore'], diamer: ['Diamer'], ghizer: ['Ghizer'],
  ghizer_gupisyasin: ['Ghizer', 'Gupis-Yasin'], ghanche: ['Ghanche'],
};

const HN_NOTE = 'Seat fell in the Hunza\u2013Nagar district in the pre-2015 setup; mapped by constituency name (Nagar-I / Nagar-II / Hunza).';

// ---------------- 2009 rows ----------------
// Winner + party from the 2009 election article by-constituency table, cross-confirmed by
// each constituency article's Members table; votes from the constituency articles.
const rows2009 = [
  { c: 'GBA-1 (Gilgit-I)', d: D.g1, w: { name: 'Syed Raziuddin Rizvi', party: IND }, votes: 10012, conf: 'A',
    note: 'Elected as an independent; later joined PPP. Constituency page prose/members table: 10,012 votes.' },
  { c: 'GBA-2 (Gilgit-II)', d: D.g1, w: { name: 'Deedar Ali', party: IND }, votes: 5241, conf: 'B',
    ru: { name: 'Jamil Ahmad', party: PPP },
    note: 'Elected as an independent; later joined Islami Tehreek Pakistan. Wikipedia election box shows conflicting winner total (5,486). Runner-up per page election box.' },
  { c: 'GBA-3 (Gilgit-III)', d: D.g1, w: { name: 'Aftab Haider', party: PPP }, votes: 6214, conf: 'A',
    ru: { name: 'Capt(Rtd.) Hadi Hussain', party: MQM },
    note: 'Re-polling was held in this constituency after the 12 Nov 2009 poll.' },
  { c: 'GBA-4 (Nagar-I)', d: D.nagar, w: { name: 'Muhammad Ali Akhtar', party: PPP }, votes: 3890, conf: 'A',
    ru: { name: 'Muhammad Ali', party: IND }, note: HN_NOTE + ' Page prose cites 3,885; election box and members table give 3,890.' },
  { c: 'GBA-5 (Nagar-II)', d: D.nagar, w: { name: 'Mirza Hussain', party: PMLQ }, votes: 1890, conf: 'A',
    ru: { name: 'Zulfiqar Ali Murad', party: PPP }, note: HN_NOTE },
  { c: 'GBA-6 (Hunza)', d: D.hunza, w: { name: 'Wazir Baig', party: PPP }, votes: 5270, conf: 'A',
    ru: { name: 'Kamil Jan', party: MQM }, note: HN_NOTE },
  { c: 'GBA-7 (Skardu-I)', d: D.skardu, w: { name: 'Syed Mehdi Shah', party: PPP }, votes: 6997, conf: 'A',
    ru: { name: 'Prince Sher Yar Khan', party: PMLQ },
    note: 'Mehdi Shah became the 1st Chief Minister of Gilgit-Baltistan.' },
  { c: 'GBA-8 (Skardu-II)', d: D.skardu, w: { name: 'Sheikh Nisar Hussain Sarbaz', party: PPP }, votes: 8077, conf: 'A',
    ru: { name: 'Syed Muhammad Ali Shah', party: IND } },
  { c: 'GBA-9 (Skardu-III)', d: D.skardu, w: { name: 'Wazir Shakeel Ahmed', party: PPP }, votes: 6432, conf: 'A' },
  { c: 'GBA-10 (Skardu-IV)', d: D.skardu, w: { name: 'Wazir Hassan', party: PPP }, votes: 3578, conf: 'A' },
  { c: 'GBA-11 (Kharmang)', d: D.kharmang, w: { name: 'Syed Mohammad Ali Shah', party: PPP }, votes: 3145, conf: 'A' },
  { c: 'GBA-12 (Shigar)', d: D.shigar, w: { name: 'Raja Azam Khan Amacha', party: MQM }, votes: 10520, conf: 'B',
    ru: { name: 'Imran Nadeem', party: PPP },
    note: 'Only seat won by MQM in 2009. Page prose/election box give 10,520 (19,338 votes cast; runner-up Imran Nadeem 8,818); the members table gives 5,039.' },
  { c: 'GBA-13 (Astore-I)', d: D.astore, w: { name: 'Abdul Hameed Khan', party: IND }, votes: 3771, conf: 'A',
    ru: { name: 'Rana Farman Ali', party: PMLN }, note: 'Elected as an independent; later joined PPP.' },
  { c: 'GBA-14 (Astore-II)', d: D.astore, w: { name: 'Mohammad Naseer', party: PPP }, votes: 1915, conf: 'A' },
  { c: 'GBA-15 (Diamer-I)', d: D.diamer, w: { name: 'Bashir Ahmed', party: PMLQ }, votes: 2356, conf: 'A' },
  { c: 'GBA-16 (Diamer-II)', d: D.diamer, w: { name: 'Janbaz Khan', party: PMLN }, votes: 2403, conf: 'A' },
  { c: 'GBA-17 (Diamer-III)', d: D.diamer, w: { name: 'Rehmat Khaliq', party: JUIF }, votes: 4403, conf: 'A',
    note: 'The 2009 article infobox miscites Khaliq\u2019s seat as GBA-18; the by-constituency table and the GBA-17 constituency page confirm GBA-17.' },
  { c: 'GBA-18 (Diamer-IV)', d: D.diamer, w: { name: 'Gulbar Khan', party: JUIF }, votes: 2741, conf: 'A' },
  { c: 'GBA-19 (Ghizer-I)', d: D.ghizer, w: { name: 'Karam Ali Shah', party: PPP }, votes: null, conf: 'A',
    ru: null,
    note: 'Poll postponed from 12 Nov 2009 due to the death of an MQM candidate; held 22 December 2009, won by Karam Ali Shah (Election Commission GB cited on constituency page). No vote total stated on Wikipedia. Shah became Governor in 2011; Nawaz Khan Naji (Balawaristan National Front) won the 2011 by-election.' },
  { c: 'GBA-20 (Ghizer-II)', d: D.ghizer, w: { name: 'Ali Madad Sher', party: PPP }, votes: 3206, conf: 'A' },
  { c: 'GBA-21 (Ghizer-III)', d: D.ghizer_gupisyasin, w: { name: 'Muhammad Ayub Shah', party: IND }, votes: 3206, conf: 'B',
    note: 'Elected as an independent; later joined PPP. Wikipedia states the same vote figure (3,206) for GBA-20 and GBA-21 \u2014 treat with caution.' },
  { c: 'GBA-22 (Ghanche-I)', d: D.ghanche, w: { name: 'Mohammad Jaffer', party: PPP }, votes: 3772, conf: 'A' },
  { c: 'GBA-23 (Ghanche-II)', d: D.ghanche, w: { name: 'Maulana Mohammad Abdullah', party: PMLN }, votes: 4240, conf: 'A' },
  { c: 'GBA-24 (Ghanche-III)', d: D.ghanche, w: { name: 'Muhammad Ismail', party: PPP }, votes: 4770, conf: 'A' },
];

// ---------------- 2015 rows ----------------
// Winner, votes, runner-up from the 2015 election article by-constituency table
// (sourced there to the official Election Commission GB 2015 results).
const rows2015 = [
  { c: 'GBA-1 (Gilgit-I)', d: D.g1, w: { name: 'Jafarullah Khan', party: PMLN }, votes: 7171, conf: 'A',
    ru: { name: 'Amjad Hussain Azar', party: PPP } },
  { c: 'GBA-2 (Gilgit-II)', d: D.g1, w: { name: 'Hafiz Hafeezur Rehman', party: PMLN }, votes: 10739, conf: 'A',
    ru: { name: 'Jamil Ahmad', party: PPP },
    note: 'Hafeezur Rehman became the 2nd Chief Minister of Gilgit-Baltistan (elected 26 June 2015).' },
  { c: 'GBA-3 (Gilgit-III)', d: D.g1, w: { name: 'Muhammad Iqbal', party: PMLN }, votes: 7852, conf: 'A',
    ru: { name: 'Muhammad Shafi', party: ITP } },
  { c: 'GBA-4 (Nagar-I)', d: D.nagar, w: { name: 'Muhammad Ali Haidar', party: ITP }, votes: 5039, conf: 'A',
    ru: { name: 'Javed Hussain', party: PPP } },
  { c: 'GBA-5 (Nagar-II)', d: D.nagar, w: { name: 'Rizwan Ali', party: MWM }, votes: 2171, conf: 'A',
    ru: { name: 'Prince Qasim Ali', party: IND },
    note: 'Constituency page members table gives 2,141; the 2015 results table (official EC GB) gives 2,171.' },
  { c: 'GBA-6 (Hunza)', d: D.hunza, w: { name: 'Mir Ghazanfar Ali Khan', party: PMLN }, votes: 8242, conf: 'A',
    ru: { name: 'Baba Jan', party: AWP } },
  { c: 'GBA-7 (Skardu-I)', d: D.skardu, w: { name: 'Muhammad Akbar', party: PMLN }, votes: 3331, conf: 'A',
    ru: { name: 'Raja Jalal Hussain Maqpoon', party: PTI },
    note: 'Won by a single vote (3,331 vs 3,330) after a ballot recount.' },
  { c: 'GBA-8 (Skardu-II)', d: D.skardu, w: { name: 'Kacho Imtiaz Haider', party: MWM }, votes: 10411, conf: 'A',
    ru: { name: 'Syed Muhammad Ali', party: PMLN } },
  { c: 'GBA-9 (Skardu-III)', d: D.skardu, w: { name: 'Fida Muhammad Nashad', party: PMLN }, votes: 6201, conf: 'A',
    ru: { name: 'Wazir Muhammad Saleem', party: MWM } },
  { c: 'GBA-10 (Skardu-IV)', d: D.skardu, w: { name: 'Muhammad Sikandar', party: ITP }, votes: 4949, conf: 'A',
    ru: { name: 'Raja Nasir Ali Khan Maqpoon', party: MWM } },
  { c: 'GBA-11 (Kharmang)', d: D.kharmang, w: { name: 'Iqbal Hassan', party: PMLN }, votes: 5165, conf: 'A',
    ru: { name: 'Syed Amjad Ali Zaidi', party: PTI } },
  { c: 'GBA-12 (Shigar)', d: D.shigar, w: { name: 'Imran Nadeem', party: PPP }, votes: 10422, conf: 'A',
    ru: { name: 'Raja Azam Khan Amacha', party: PMLN },
    note: 'Only general seat won by PPP in 2015.' },
  { c: 'GBA-13 (Astore-I)', d: D.astore, w: { name: 'Rana Farman Ali', party: PMLN }, votes: 5942, conf: 'A',
    ru: { name: 'Khalid Khurshid', party: IND } },
  { c: 'GBA-14 (Astore-II)', d: D.astore, w: { name: 'Barkat Jamil', party: PMLN }, votes: 3994, conf: 'A',
    ru: { name: 'Abdul Sami', party: JI } },
  { c: 'GBA-15 (Diamer-I)', d: D.diamer, w: { name: 'Shah Baig', party: JUIF }, votes: 3713, conf: 'A',
    ru: { name: 'Fidaullah', party: PPP } },
  { c: 'GBA-16 (Diamer-II)', d: D.diamer, w: { name: 'Janbaz Khan', party: PMLN }, votes: 3622, conf: 'A',
    ru: { name: 'Abdul Aziz', party: IND },
    note: 'Constituency page (GBVotes source) gives 3,327; the 2015 results table (official EC GB) gives 3,622.' },
  { c: 'GBA-17 (Diamer-III)', d: D.diamer, w: { name: 'Haider Khan', party: PMLN }, votes: 4184, conf: 'A',
    ru: { name: 'Rehmat Khaliq', party: JUIF } },
  { c: 'GBA-18 (Diamer-IV)', d: D.diamer, w: { name: 'Muhammad Wakeel', party: PMLN }, votes: 3761, conf: 'A',
    ru: { name: 'Gulbar Khan', party: JUIF },
    note: 'Constituency page members table gives 3,527; the 2015 results table (official EC GB) gives 3,761.' },
  { c: 'GBA-19 (Ghizer-I)', d: D.ghizer, w: { name: 'Nawaz Khan Naji', party: IND }, votes: 5259, conf: 'A',
    ru: { name: 'Shakeel Ahmed', party: PMLN },
    note: 'Elected as an independent (BNF leader); assembly records indicate he later joined the Balawaristan National Front.' },
  { c: 'GBA-20 (Ghizer-II)', d: D.ghizer, w: { name: 'Fida Khan', party: IND }, votes: 4991, conf: 'A',
    ru: { name: 'Sultan Madad', party: PMLN },
    note: 'Elected as an independent; later joined PML(N).' },
  { c: 'GBA-21 (Ghizer-III)', d: D.ghizer_gupisyasin, w: { name: 'Raja Jehanzaib', party: PTI }, votes: 7252, conf: 'A',
    ru: { name: 'Ghulam Muhammad', party: PMLN } },
  { c: 'GBA-22 (Ghanche-I)', d: D.ghanche, w: { name: 'Muhammad Ibrahim Sanai', party: PMLN }, votes: 11382, conf: 'A',
    ru: { name: 'Amina Bibi Ansari', party: PTI } },
  { c: 'GBA-23 (Ghanche-II)', d: D.ghanche, w: { name: 'Ghulam Hussain', party: PMLN }, votes: 6657, conf: 'A',
    ru: { name: 'Amina Bibi Ansari', party: PTI } },
  { c: 'GBA-24 (Ghanche-III)', d: D.ghanche, w: { name: 'Mohammad Shafiq', party: PMLN }, votes: 5226, conf: 'A',
    ru: { name: 'Muhammad Ismail', party: PPP },
    note: 'Official 2015 result. On 4 June 2020 Muhammad Ismail was notified as the winner of this 2015 seat after a legal challenge, but the Assembly was dissolved on 23 June 2020 before he could be sworn in.' },
];

const CONSTITUENCY_PAGES = {
  'GBA-1 (Gilgit-I)': 'GBA-1_Gilgit-I', 'GBA-2 (Gilgit-II)': 'GBA-2_Gilgit-II',
  'GBA-3 (Gilgit-III)': 'GBA-3_Gilgit-III', 'GBA-4 (Nagar-I)': 'GBA-4_Nagar-I',
  'GBA-5 (Nagar-II)': 'GBA-5_Nagar-II', 'GBA-6 (Hunza)': 'GBA-6_Hunza',
  'GBA-7 (Skardu-I)': 'GBA-7_Skardu-I', 'GBA-8 (Skardu-II)': 'GBA-8_Skardu-II',
  'GBA-9 (Skardu-III)': 'GBA-9_Skardu-III', 'GBA-10 (Skardu-IV)': 'GBA-10_Skardu-IV',
  'GBA-11 (Kharmang)': 'GBA-11_Kharmang', 'GBA-12 (Shigar)': 'GBA-12_Shigar',
  'GBA-13 (Astore-I)': 'GBA-13_Astore-I', 'GBA-14 (Astore-II)': 'GBA-14_Astore-II',
  'GBA-15 (Diamer-I)': 'GBA-15_Diamer-I', 'GBA-16 (Diamer-II)': 'GBA-16_Diamer-II',
  'GBA-17 (Diamer-III)': 'GBA-17_Diamer-III', 'GBA-18 (Diamer-IV)': 'GBA-18_Diamer-IV',
  'GBA-19 (Ghizer-I)': 'GBA-19_Ghizer-I', 'GBA-20 (Ghizer-II)': 'GBA-20_Ghizer-II',
  'GBA-21 (Ghizer-III)': 'GBA-21_Ghizer-III', 'GBA-22 (Ghanche-I)': 'GBA-22_Ghanche-I',
  'GBA-23 (Ghanche-II)': 'GBA-23_Ghanche-II', 'GBA-24 (Ghanche-III)': 'GBA-24_Ghanche-III',
};

const rows = [];
for (const r of rows2009) {
  rows.push({
    constituency: r.c, election: '2009', region: 'GB', district: r.d,
    winner: r.w, votes: r.votes,
    runnerUp: r.ru || null,
    source: WIKI + CONSTITUENCY_PAGES[r.c],
    confidence: r.conf, note: r.note || null,
  });
}
for (const r of rows2015) {
  rows.push({
    constituency: r.c, election: '2015', region: 'GB', district: r.d,
    winner: r.w, votes: r.votes,
    runnerUp: r.ru || null,
    source: SRC_2015,
    confidence: r.conf, note: r.note || null,
  });
}

const out = {
  meta: {
    title: 'GBLA winners 2009 & 2015',
    retrieved: '2026-12-19',
    policy: 'Real winners only. null when not found \u2014 never invented.',
    sources: [
      SRC_2009,
      SRC_2015,
      SRC_CM,
      ...Object.keys(CONSTITUENCY_PAGES).sort((a, b) => parseInt(a.slice(4)) - parseInt(b.slice(4)))
        .map(k => WIKI + CONSTITUENCY_PAGES[k]),
    ],
    counts: {
      rows: rows.length,
      byElection: {
        '2009': rows.filter(r => r.election === '2009').length,
        '2015': rows.filter(r => r.election === '2015').length,
      },
    },
    notes: [
      '2009: first GBLA election (12 November 2009), 24 general seats (GBA-1..GBA-24); GBA-19 poll postponed to 22 December 2009 (won by Karam Ali Shah, PPP). Reserved seats for women/technocrats are not included here.',
      '2015: second GBLA election (8 June 2015), 24 general seats; winner/runner-up votes from the official Election Commission GB results table reproduced on Wikipedia.',
      'Party names are Wikipedia article titles. 2009 winners shown as "Independent" were elected as independents; several later joined PPP or Islami Tehreek Pakistan (noted per row).',
      'district = platform district(s) from public/data/admin_hierarchy.json regions.GB.districts that the seat covers per Wikipedia; constituency-name based for the pre-2015 Hunza\u2013Nagar seats (GBA-4/5 \u2192 Nagar, GBA-6 \u2192 Hunza).',
    ],
    gbChiefMinisters: [
      {
        name: 'Syed Mehdi Shah', party: PPP, role: 'Chief Minister',
        from: '2009-12', until: '2014-12',
        source: SRC_CM, confidence: 'A',
        note: 'First GBLA chief minister; entered office 11 December 2009 (sworn in after the 2009 election), left office 11 December 2014 per Wikipedia\u2019s list (caretaker Sher Jehan Mir followed until June 2015).',
      },
      {
        name: 'Hafiz Hafeezur Rehman', party: PMLN, role: 'Chief Minister',
        from: '2015-06', until: '2020-06',
        source: SRC_CM, confidence: 'A',
        note: 'Elected GBA-2 (Gilgit-II) in 2015; entered office 26 June 2015, left 23 June 2020 (caretaker Mir Afzal followed until December 2020).',
      },
      {
        name: 'Khalid Khurshid', party: PTI, role: 'Chief Minister',
        from: '2020-12', until: '2023-07',
        source: SRC_CM, confidence: 'A',
        note: 'Entered office 1 December 2020 after the 2020 election; left office 4 July 2023 (disqualification). Runner-up at GBA-13 (Astore-I) in 2015 as an independent.',
      },
    ],
  },
  rows,
};

fs.writeFileSync(OUT, JSON.stringify(out, null, 2) + '\n');
console.log('WROTE', OUT, (JSON.stringify(out).length), 'bytes;', rows.length, 'rows');
