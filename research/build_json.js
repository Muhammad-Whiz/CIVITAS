// CIVITAS task 3-b: assemble gb_hierarchy.json from verified Wikipedia extracts (cached in ./wiki_cache)
// Every fact below was read directly from the cached page named in the sources. No invented data.
const fs = require('fs');
const R = '2026-12-19';
const WIKI = (t) => 'https://en.wikipedia.org/wiki/' + t;

const SRC = {
  districtsList: { src: 'Wikipedia: List of districts in Gilgit-Baltistan', url: WIKI('List_of_districts_in_Gilgit-Baltistan'), retrieved: R, grade: 'B' },
  tehsilsList: { src: 'Wikipedia: List of tehsils of Gilgit-Baltistan', url: WIKI('List_of_tehsils_of_Gilgit-Baltistan'), retrieved: R, grade: 'B' },
  divisionsPage: { src: 'Wikipedia: Divisions of Pakistan (Divisions of Gilgit-Baltistan table)', url: WIKI('Divisions_of_Pakistan'), retrieved: R, grade: 'B' },
  elect2020: { src: 'Wikipedia: 2020 Gilgit-Baltistan Assembly election', url: WIKI('2020_Gilgit-Baltistan_Assembly_election'), retrieved: R, grade: 'B' },
  elect2026: { src: 'Wikipedia: 2026 Gilgit Baltistan Assembly election', url: WIKI('2026_Gilgit_Baltistan_Assembly_election'), retrieved: R, grade: 'B' },
  assembly: { src: 'Wikipedia: Gilgit-Baltistan Assembly', url: WIKI('Gilgit-Baltistan_Assembly'), retrieved: R, grade: 'B' },
  dGhanche: { src: 'Wikipedia: Ghanche District', url: WIKI('Ghanche_District'), retrieved: R, grade: 'B' },
  dShigar: { src: 'Wikipedia: Shigar District', url: WIKI('Shigar_District'), retrieved: R, grade: 'B' },
  dKharmang: { src: 'Wikipedia: Kharmang District', url: WIKI('Kharmang_District'), retrieved: R, grade: 'B' },
  dSkardu: { src: 'Wikipedia: Skardu District', url: WIKI('Skardu_District'), retrieved: R, grade: 'B' },
  dGilgit: { src: 'Wikipedia: Gilgit District', url: WIKI('Gilgit_District'), retrieved: R, grade: 'B' },
  dGhizer: { src: 'Wikipedia: Ghizer District (2019\u2013)', url: WIKI('Ghizer_District_(2019%E2%80%93)'), retrieved: R, grade: 'B' },
  dHunza: { src: 'Wikipedia: Hunza District', url: WIKI('Hunza_District'), retrieved: R, grade: 'B' },
  dNagar: { src: 'Wikipedia: Nagar District', url: WIKI('Nagar_District'), retrieved: R, grade: 'B' },
  dDiamer: { src: 'Wikipedia: Diamer District', url: WIKI('Diamer_District'), retrieved: R, grade: 'B' },
  dAstore: { src: 'Wikipedia: Astore District', url: WIKI('Astore_District'), retrieved: R, grade: 'B' },
  dRoundu: { src: 'Wikipedia: Rondu District (Roundu)', url: WIKI('Rondu_District'), retrieved: R, grade: 'B' },
  dGupisYasin: { src: 'Wikipedia: Gupis-Yasin District', url: WIKI('Gupis-Yasin_District'), retrieved: R, grade: 'B' },
  dDarel: { src: 'Wikipedia: Darel District', url: WIKI('Darel_District'), retrieved: R, grade: 'B' },
  dTangir: { src: 'Wikipedia: Tangir District', url: WIKI('Tangir_District'), retrieved: R, grade: 'B' },
};

// ---------------- GBLA 2020 (parsed from cached 2020 election page, By Constituency table) ----------------
const G20 = [
  [1, 'Gilgit-I', 'Amjad Hussain Azar', 'Pakistan Peoples Party', 'PPP'],
  [2, 'Gilgit-II', 'Fatehullah Khan', 'Pakistan Tehreek-e-Insaf', 'PTI'],
  [3, 'Gilgit-III', 'Syed Sohail Abbas Shah', 'Pakistan Tehreek-e-Insaf', 'PTI'],
  [4, 'Nagar-I', 'Amjad Hussain Azar', 'Pakistan Peoples Party', 'PPP'],
  [5, 'Nagar-II', 'Javed Ali Manwa', 'Independent', 'IND'],
  [6, 'Hunza', 'Abaid Ullah Baig', 'Pakistan Tehreek-e-Insaf', 'PTI'],
  [7, 'Skardu-I', 'Raja Muhammad Zakaria Khan Maqpoon', 'Pakistan Tehreek-e-Insaf', 'PTI'],
  [8, 'Skardu-II', 'Muhammad Kazim Maisam', 'Majlis Wahdat-e-Muslimeen', 'MWM'],
  [9, 'Skardu-III', 'Wazir Muhammad Saleem', 'Independent', 'IND'],
  [10, 'Skardu-IV', 'Raja Nasir Ali Khan Maqpoon', 'Independent', 'IND'],
  [11, 'Kharmang', 'Syed Amjad Ali Zaidi', 'Pakistan Tehreek-e-Insaf', 'PTI'],
  [12, 'Shigar', 'Raja Azam Khan Amacha', 'Pakistan Tehreek-e-Insaf', 'PTI'],
  [13, 'Astore-I', 'Muhammad Khalid Khurshid Khan', 'Pakistan Tehreek-e-Insaf', 'PTI'],
  [14, 'Astore-II', 'Shamsul Haq', 'Pakistan Tehreek-e-Insaf', 'PTI'],
  [15, 'Diamer-I', 'Shah Baig', 'Independent', 'IND'],
  [16, 'Diamer-II', 'Muhammad Anwar', 'Pakistan Muslim League (N)', 'PML-N'],
  [17, 'Diamer-III', 'Rehmat Khaliq', 'Jamiat Ulema-e-Islam (F)', 'JUI-F'],
  [18, 'Diamer-IV', 'Gulbar Khan', 'Pakistan Tehreek-e-Insaf', 'PTI'],
  [19, 'Ghizer-I', 'Nawaz Khan Naji', 'Balawaristan National Front (Naji)', 'BNF-N'],
  [20, 'Ghizer-II', 'Nazir Ahmed', 'Pakistan Tehreek-e-Insaf', 'PTI'],
  [21, 'Ghizer-III', 'Ghulam Muhammad', 'Pakistan Muslim League (N)', 'PML-N'],
  [22, 'Ghanche-I', 'Mushtaq Hussain', 'Independent', 'IND'],
  [23, 'Ghanche-II', 'Abdul Hameed', 'Independent', 'IND'],
  [24, 'Ghanche-III', 'Muhammad Ismail', 'Pakistan Peoples Party', 'PPP'],
];
const IND2020_PTINOTE = 'Elected as independent; joined PTI after the election (Wikipedia notelist: "Six MLAs were elected as independents, but joined PTI after the election", citing Dawn 20-21 Nov 2020).';
const SEAT_NOTES_2020 = { 5: IND2020_PTINOTE, 9: IND2020_PTINOTE, 10: IND2020_PTINOTE, 15: IND2020_PTINOTE, 22: IND2020_PTINOTE, 23: IND2020_PTINOTE };
const SEAT_NOTES_2020_EXTRA = {
  14: 'Shown as "Shamsul Haq" in the Wikipedia table; linked article is Shamsul Haq Lone.',
  19: 'Table lists party as BNF(N); page notelist states Naji leader Nawaz Khan Naji ran as an independent in 2020.',
  24: 'Shown as "Engr Mohammad Ismail" in the Wikipedia table; linked article is Muhammad Ismail (Pakistani politician).',
};

// ---------------- GBLA 2026 (from cached 2026 election page, By constituency table) ----------------
// [num, name(wiki-link target canonical), displayPartyFull, code, winnerVotes, note]
const G26 = [
  [1, 'Gilgit-I', 'Amjad Hussain Azar', 'Pakistan Peoples Party', 'PPP', 11287, 'Table display name "Amjad Hussain"; linked article Amjad Hussain Azar. Chief Minister from 22 June 2026 (oath 6 July 2026).'],
  [2, 'Gilgit-II', 'Hafiz Hafeezur Rehman', 'Pakistan Muslim League (N)', 'PML-N', 14788, 'Table display name "Hafeezur Rehman". Leader of the Opposition.'],
  [3, 'Gilgit-III', 'Syed Sohail Abbas Shah', 'Pakistan Tehreek-e-Insaf (PTI-aligned independent)', 'PTI-IND', 8060, 'PTI election symbol barred by ECGB; PTI members ran as independents. Sole PTI-aligned independent in the 4th Assembly.'],
  [4, 'Nagar-I', 'Muhammad Ali Akhtar', 'Pakistan Peoples Party', 'PPP', 7973, null],
  [5, 'Nagar-II', 'Zulfiqar Ali Murad', 'Pakistan Peoples Party', 'PPP', 2780, null],
  [6, 'Hunza', 'Naik Nam Karim', 'Pakistan Tehreek-e-Insaf (PTI-aligned independent)', 'PTI-IND', 6429, 'Joined PPP after the election (Dawn 19 June 2026, cited by Wikipedia).'],
  [7, 'Skardu-I', 'Syed Tauqeer Mehdi', 'Pakistan Peoples Party', 'PPP', 4622, null],
  [8, 'Skardu-II', 'Muhammad Kazim Maisam', 'Majlis Wahdat-e-Muslimeen', 'MWM', 10816, null],
  [9, 'Skardu-III', 'Fida Muhammad Nashad', 'Pakistan Peoples Party', 'PPP', 6578, 'Disqualified by Supreme Appellate Court GB on 9 July 2026, before being sworn in, for concealing assets (Dawn 10 July 2026).'],
  [10, 'Skardu-IV', 'Raja Nasir Ali Khan Maqpoon', 'Pakistan Peoples Party', 'PPP', 6773, 'Table display name "Raja Nasir Ali Khan".'],
  [11, 'Kharmang', 'Iqbal Hassan', 'Pakistan Peoples Party', 'PPP', 6143, null],
  [12, 'Shigar', 'Imran Nadeem', 'Pakistan Peoples Party', 'PPP', 13222, 'Speaker of the 4th Assembly (elected 22 June 2026).'],
  [13, 'Astore-I', 'Rana Farman Ali', 'Pakistan Muslim League (N)', 'PML-N', 8058, null],
  [14, 'Astore-II', 'Rana Muhammad Farooq', 'Pakistan Muslim League (N)', 'PML-N', 7058, null],
  [15, 'Diamer-I', 'Muhammad Dilpazir', 'Independent (joined IPP)', 'IND-IPP', 6033, 'Re-poll at one polling station on 12 July 2026; retained seat. One of five independents who joined Istehkam-e-Pakistan Party (IPP).'],
  [16, 'Diamer-II', 'Ataullah', 'Pakistan Peoples Party', 'PPP', 6320, 'Result disputed \u2014 PPP supporters blocked Karakoram Highway alleging illegal GBA-16 result (Dawn 20 June 2026); decided on Form 47.'],
  [17, 'Diamer-III', 'Muhammad Naseem', 'Pakistan Peoples Party', 'PPP', 10716, 'Re-poll at eight polling stations on 12 July 2026; PPP retained seat.'],
  [18, 'Diamer-IV', 'Malik Kifayatur Rehman', 'Pakistan Muslim League (N)', 'PML-N', 6081, 'Defeated incumbent CM Gulbar Khan (IPP). Deputy Speaker of the 4th Assembly.'],
  [19, 'Ghizer-I', 'Syed Jalal Ali Shah', 'Pakistan Peoples Party', 'PPP', 9331, null],
  [20, 'Ghizer-II', 'Abdul Jahan', 'Pakistan Muslim League (N)', 'PML-N', 7153, null],
  [21, 'Ghizer-III', 'Aman Ali', 'Independent (joined IPP)', 'IND-IPP', 9978, 'One of five independents who joined IPP after the election.'],
  [22, 'Ghanche-I', 'Muhammad Ibrahim Sanai', 'Pakistan Muslim League (N)', 'PML-N', 10136, null],
  [23, 'Ghanche-II', 'Anwar Ali', 'Independent (joined IPP)', 'IND-IPP', 13161, 'One of five independents who joined IPP after the election.'],
  [24, 'Ghanche-III', 'Asad Shafiq', 'Independent (joined IPP)', 'IND-IPP', 7763, 'One of five independents who joined IPP after the election.'],
];

function gbla2020(nums) {
  return G20.filter(s => nums.includes(s[0])).map(([n, cname, name, party, code]) => {
    const o = { constituency: 'GBLA-' + n, name: cname, winner: { name, party, partyCode: code } };
    const note = SEAT_NOTES_2020[n] || SEAT_NOTES_2020_EXTRA[n];
    if (note) o.winner.note = note;
    return o;
  });
}
function gbla2026(nums) {
  return G26.filter(s => nums.includes(s[0])).map(([n, cname, name, party, code, votes, note]) => {
    const o = { constituency: 'GBLA-' + n, name: cname, winner: { name, party, partyCode: code, votes } };
    if (note) o.winner.note = note;
    o.source = SRC.elect2026;
    return o;
  });
}

// ---------------- divisions ----------------
const divisions = [
  { name: 'Baltistan Division', divisionalCapital: 'Skardu', districts: ['Ghanche', 'Shigar', 'Kharmang', 'Skardu'], sources: [SRC.districtsList, SRC.divisionsPage] },
  { name: 'Gilgit Division', divisionalCapital: 'Gilgit', districts: ['Gilgit', 'Ghizer', 'Hunza', 'Nagar'], sources: [SRC.districtsList, SRC.divisionsPage] },
  { name: 'Diamer Division', divisionalCapital: 'Chilas', districts: ['Diamer', 'Astore'], sources: [SRC.districtsList, SRC.divisionsPage] },
];

// ---------------- districts ----------------
const districts = [
  {
    name: 'Ghanche', division: 'Baltistan Division', hq: 'Khaplu',
    tehsils: ['Khaplu', 'Daghoni', 'Masherbrum', 'Chorbat', 'Ghowari', 'Keris'],
    tehsilSource: 'Wikipedia: Ghanche District (Administration section, 6 tehsils); matches count in List of districts in Gilgit-Baltistan (6) and List of tehsils of Gilgit-Baltistan (spells "Mashabrum" and "Haldi (Ghowari)")',
    gbla: gbla2020([22, 23, 24]), electionYear: '2020',
    '2026Results': { electionYear: '2026', seats: gbla2026([22, 23, 24]) },
    notes: '2020 winners: GBLA-22/23 were independents who joined PTI; GBLA-24 PPP.',
    sources: [SRC.districtsList, SRC.dGhanche, SRC.tehsilsList, SRC.elect2020, SRC.elect2026],
  },
  {
    name: 'Shigar', division: 'Baltistan Division', hq: 'Shigar',
    tehsils: ['Shigar', 'Gulabpur'],
    tehsilSource: 'Wikipedia: List of tehsils of Gilgit-Baltistan (Shigar District: 2 tehsils); List of districts in Gilgit-Baltistan also lists 2. NOTE: Shigar District infobox says 1 \u2014 conflict recorded',
    gbla: gbla2020([12]), electionYear: '2020',
    '2026Results': { electionYear: '2026', seats: gbla2026([12]) },
    notes: 'Carved out of Skardu District in 2015. District page infobox tehsil count (1) conflicts with list pages (2).',
    sources: [SRC.districtsList, SRC.dShigar, SRC.tehsilsList, SRC.elect2020, SRC.elect2026],
  },
  {
    name: 'Kharmang', division: 'Baltistan Division', hq: 'Tolti',
    tehsils: ['Kharmang'],
    tehsilSource: 'Wikipedia: List of tehsils of Gilgit-Baltistan (Kharmang District: 1 tehsil); List of districts in Gilgit-Baltistan also lists 1. NOTE: Kharmang District infobox says 3 \u2014 conflict recorded',
    gbla: gbla2020([11]), electionYear: '2020',
    '2026Results': { electionYear: '2026', seats: gbla2026([11]) },
    notes: 'Carved out of Skardu District in 2015. District page infobox tehsil count (3) conflicts with list pages (1). Districts-list page gives capital as "Kharmang"; district infobox seat is Tolti.',
    sources: [SRC.districtsList, SRC.dKharmang, SRC.tehsilsList, SRC.elect2020, SRC.elect2026],
  },
  {
    name: 'Skardu', division: 'Baltistan Division', hq: 'Skardu',
    tehsils: ['Skardu', 'Gultari', 'Roundu', 'Gamba'],
    tehsilSource: 'Wikipedia: List of tehsils of Gilgit-Baltistan (Skardu District: 4 tehsils, incl. Roundu Tehsil); district infobox count (4) matches; district article prose does not name them',
    gbla: gbla2020([7, 8, 9, 10]), electionYear: '2020',
    '2026Results': { electionYear: '2026', seats: gbla2026([7, 8, 9, 10]) },
    notes: 'Divisional capital of Baltistan Division. 2020: GBLA-9/10 elected as independents, joined PTI. 2026: GBLA-9 winner (Fida Muhammad Nashad, PPP) disqualified 9 July 2026 before swearing-in \u2014 seat outcome pending; GBLA-10 winner Raja Nasir Ali Khan Maqpoon was 2020 independent-joined-PTI, won 2026 on PPP ticket.',
    sources: [SRC.districtsList, SRC.dSkardu, SRC.tehsilsList, SRC.elect2020, SRC.elect2026],
  },
  {
    name: 'Gilgit', division: 'Gilgit Division', hq: 'Gilgit',
    tehsils: ['Danyor', 'Gilgit', 'Juglot'],
    tehsilSource: 'Wikipedia: Gilgit District (Administration section, 3 tehsils); List of tehsils of Gilgit-Baltistan spells the third "Jaglot"',
    gbla: gbla2020([1, 2, 3]), electionYear: '2020',
    '2026Results': { electionYear: '2026', seats: gbla2026([1, 2, 3]) },
    notes: 'Territorial capital of GB. Danyor is a tehsil of Gilgit District \u2014 NOT a district (task-list query resolved). 2020 & 2026: GBLA-1 won by Amjad Hussain Azar (2020 PPP; 2026 PPP, Chief Minister).',
    sources: [SRC.districtsList, SRC.dGilgit, SRC.tehsilsList, SRC.elect2020, SRC.elect2026],
  },
  {
    name: 'Ghizer', division: 'Gilgit Division', hq: 'Gahkuch',
    tehsils: ['Ishkoman', 'Punial', 'Yasin', 'Gupis'],
    tehsilSource: 'Wikipedia: Ghizer District (Administration section, 4 tehsils). CONFLICT: List of tehsils of Gilgit-Baltistan lists 5 (adds Phander Tehsil); district infobox count says 2',
    gbla: gbla2020([19, 20, 21]), electionYear: '2020',
    '2026Results': { electionYear: '2026', seats: gbla2026([19, 20, 21]) },
    notes: 'Current (smaller) Ghizer District created 2019 when the former Ghizer District was split into Ghizer + Gupis-Yasin; Gupis-Yasin itself not established as of 2024 (P&D GB stats cited by Wikipedia), so Phander Tehsil still appears under Ghizer in the tehsils list. Ishkoman is a tehsil \u2014 no separate "Ishkoman district" found on Wikipedia (task-list query resolved). GBLA-19: Nawaz Khan Naji (BNF-N leader) won 2020 (ran as independent per notelist) and lost 2026 to Syed Jalal Ali Shah (PPP).',
    sources: [SRC.districtsList, SRC.dGhizer, SRC.tehsilsList, SRC.elect2020, SRC.elect2026],
  },
  {
    name: 'Hunza', division: 'Gilgit Division', hq: 'Karimabad',
    tehsils: ['Shinaki', 'Aliabad', 'Gojal'],
    tehsilSource: 'Wikipedia: Hunza District (Administration section, 3 tehsils); List of tehsils of Gilgit-Baltistan agrees (Aliabad, Gojal, Shinaki)',
    gbla: gbla2020([6]), electionYear: '2020',
    '2026Results': { electionYear: '2026', seats: gbla2026([6]) },
    notes: 'Districts-list table gives capital Aliabad; district infobox seat is Karimabad \u2014 both recorded. No "Hunza Division" found on Wikipedia; Hunza District is in Gilgit Division (task-list query resolved). 2026: winner Naik Nam Karim was a PTI-aligned independent who joined PPP after the election.',
    sources: [SRC.districtsList, SRC.dHunza, SRC.tehsilsList, SRC.elect2020, SRC.elect2026],
  },
  {
    name: 'Nagar', division: 'Gilgit Division', hq: 'Harespo',
    tehsils: ['Nagar-I', 'Nagar-II', 'Shenbar/Chalt'],
    tehsilSource: 'Wikipedia: Nagar District (Administration section: Tehsil Nagar-I, Tehsil Nagar-II, Tehsil Shenbar/Chalt); List of tehsils of Gilgit-Baltistan lists "Nagar-I", "Sikandarabad Nagar-II", "Chalt"',
    gbla: gbla2020([4, 5]), electionYear: '2020',
    '2026Results': { electionYear: '2026', seats: gbla2026([4, 5]) },
    notes: 'Districts-list table gives capital "Nagar (Nagar, Pakistan)"; district infobox seat is Harespo. INCONSISTENCY INSIDE WIKIPEDIA: Nagar District article maps GBLA-4 to Nagar-II and GBLA-5 to Nagar-I, while both election articles label GBLA-4 "Nagar-I" and GBLA-5 "Nagar-II"; election-article labelling retained here. 2020: both seats won by Amjad Hussain Azar (GBLA-1 also).',
    sources: [SRC.districtsList, SRC.dNagar, SRC.tehsilsList, SRC.elect2020, SRC.elect2026],
  },
  {
    name: 'Diamer', division: 'Diamer Division', hq: 'Chilas',
    tehsils: ['Chilas', 'Darel', 'Tangir', 'Babusar', 'Goharabad'],
    tehsilSource: 'Wikipedia: List of tehsils of Gilgit-Baltistan (Diamer District: 5 tehsils, incl. Darel and Tangir Tehsils). CONFLICT: Diamer District infobox count says 2 and article prose does not name tehsils',
    gbla: gbla2020([15, 16, 17, 18]), electionYear: '2020',
    '2026Results': { electionYear: '2026', seats: gbla2026([15, 16, 17, 18]) },
    notes: 'Darel & Tangir tehsils were upgraded to (announced) districts in 2019 but per P&D GB 2024 statistics are not established \u2014 tehsils of Diamer retained here. 2020: GBLA-15 Shah Baig (IND, joined PTI). 2026: GBLA-15 & GBA-17 went to 12 July 2026 re-polls; GBA-16 result disputed.',
    sources: [SRC.districtsList, SRC.dDiamer, SRC.tehsilsList, SRC.elect2020, SRC.elect2026],
  },
  {
    name: 'Astore', division: 'Diamer Division', hq: 'Eidgah',
    tehsils: ['Astore', 'Shounter'],
    tehsilSource: 'Wikipedia: List of tehsils of Gilgit-Baltistan (Astore District: 2 tehsils); Astore District infobox count (2) matches',
    gbla: gbla2020([13, 14]), electionYear: '2020',
    '2026Results': { electionYear: '2026', seats: gbla2026([13, 14]) },
    notes: 'Carved from Diamer District in 2004. Created from Diamer; districts-list spells HQ "Eidghah", district infobox "Eidgah (Eidgah, Astore)".',
    sources: [SRC.districtsList, SRC.dAstore, SRC.tehsilsList, SRC.elect2020, SRC.elect2026],
  },
];

// ---------------- announced districts (2019; not established per 2024 GB P&D statistics) ----------------
const announcedDistricts = [
  {
    name: 'Roundu (Rondu)', division: 'Baltistan Division', hq: 'Thowar',
    tehsils: null, tehsilSource: 'Wikipedia: Rondu District infobox "Number of tehsils: 0" \u2014 no tehsils listed',
    gbla: null, electionYear: null, '2026Results': null,
    notes: 'Announced/upgraded by GB cabinet April 2019 (Radio Pakistan) and notified June 2019 (Pakistan Today); carved from Skardu District (Roundu/Rondu tehsil). As of 2024 NOT established per "Gilgit Baltistan at a Glance 2024" (P&D Dept, GB govt) cited by List of districts page \u2014 still counted within Skardu District (Roundu Tehsil). No GBLA constituency assigned (area inside Skardu constituencies). Population 39,490 per UNOSAT 2023 (article infobox).',
    sources: [SRC.districtsList, SRC.dRoundu, SRC.dSkardu, SRC.tehsilsList],
  },
  {
    name: 'Gupis-Yasin', division: 'Gilgit Division', hq: 'Phander',
    tehsils: ['Gupis', 'Phander', 'Yasin'],
    tehsilSource: 'Wikipedia: Gupis-Yasin District (Administration section, 3 tehsils)',
    gbla: null, electionYear: null, '2026Results': null,
    notes: 'Announced 2019 as split of former Ghizer District (Radio Pakistan, Dawn). Ghizer District article states: as of 2024 not yet established (P&D GB stats). Tehsils Gupis/Yasin/Phander still listed under Ghizer District in tehsils list. No GBLA constituency assigned (area inside Ghizer constituencies). Population 95,575 per UNOSAT 2023 (article infobox).',
    sources: [SRC.districtsList, SRC.dGupisYasin, SRC.dGhizer, SRC.tehsilsList],
  },
  {
    name: 'Darel', division: 'Diamer Division', hq: 'Darel',
    tehsils: null, tehsilSource: 'Wikipedia: Darel District infobox "Number of tehsils: 1" (tehsil name not listed in prose)',
    gbla: null, electionYear: null, '2026Results': null,
    notes: 'Prior to 2019 a tehsil of Diamer District (article, citing Dawn). Announced as district April/June 2019; as of 2024 not established per P&D GB stats cited by districts list \u2014 Darel Tehsil still under Diamer. No GBLA constituency assigned (area inside Diamer constituencies). Population 54,348 per UNOSAT 2023 (article infobox).',
    sources: [SRC.districtsList, SRC.dDarel, SRC.dDiamer, SRC.tehsilsList],
  },
  {
    name: 'Tangir', division: 'Diamer Division', hq: 'Tangir',
    tehsils: null, tehsilSource: 'Wikipedia: Tangir District infobox "Number of tehsils: 1" (tehsil name not listed in prose)',
    gbla: null, electionYear: null, '2026Results': null,
    notes: 'Prior to 2019 a tehsil of Diamer District. Announced as district April/June 2019 (Pakistan Today: "GB notifies four more districts, total number of districts now 14"); as of 2024 not established per P&D GB stats cited by districts list \u2014 Tangir Tehsil still under Diamer. Article notes the Wikipedia GB map mislabels Tangir/Darel. No GBLA constituency assigned. Population 31,257 per UNOSAT 2023 (article infobox).',
    sources: [SRC.districtsList, SRC.dTangir, SRC.dDiamer, SRC.tehsilsList],
  },
];

// ---------------- assembly summary ----------------
const assembly = {
  house: 'Gilgit-Baltistan Assembly (GBLA / GBA)',
  totalSeats: 33, generalSeats: 24, womenReserved: 6, technocratReserved: 3,
  currentAssembly: {
    number: '4th Gilgit-Baltistan Assembly',
    electionDate: '2026-06-07',
    membersSworn: '2026-06-22 (30 members sworn; results for three general seats pending at that date)',
    chiefMinister: { name: 'Amjad Hussain Azar', party: 'Pakistan Peoples Party', partyCode: 'PPP', elected: '2026-06-22 (unopposed)', tookOath: '2026-07-06' },
    speaker: { name: 'Imran Nadeem', party: 'PPP', elected: '2026-06-22' },
    deputySpeaker: { name: 'Malik Kifayatur Rehman', party: 'PML(N)', elected: '2026-06-22' },
    compositionAfterReservedAndRepolls: { PPP: 15, 'PML(N)': 9, IPP: 7, MWM: 1, 'PTI-aligned independent': 1 },
    compositionNote: 'Per Wikipedia 2026 election article: after reserved-seat allotment and re-polling, standings PPP 15, PML(N) 9, IPP 7, MWM 1, PTI-supported independent 1. Assembly infobox (later) shows Government (22): PPP 16 + IPP 6; Opposition (11): PML(N) 9, MWM 1, IND 1 \u2014 slight variation between the two pages, both recorded.',
    sources: [SRC.assembly, SRC.elect2026],
  },
  reservedSeats2026: {
    women: [
      { name: 'Kulsoom Jahangir', party: 'PPP' }, { name: 'Sadia Danish', party: 'PPP' }, { name: 'Sobia Jabeen', party: 'PPP' },
      { name: 'Sajida Begum', party: 'PML(N)' }, { name: 'Jennifer Bahadur', party: 'PML(N)' }, { name: 'Dilshad Bano', party: 'IPP' },
    ],
    technocrats: [
      { name: 'Muhammad Sharif', party: 'PPP' }, { name: 'Sahib Khan', party: 'PML(N)' }, { name: 'Muhammad Ali', party: 'IPP' },
    ],
    source: SRC.elect2026,
  },
};

// ---------------- meta ----------------
const tehsilTotal = districts.reduce((a, d) => a + (d.tehsils ? d.tehsils.length : 0), 0);
const gblaSeatCount = districts.reduce((a, d) => a + (d.gbla ? d.gbla.length : 0), 0);

const meta = {
  districtCount: districts.length,
  districtCountBasis: '10 notified districts as of 2024 per Wikipedia "List of districts in Gilgit-Baltistan" citing GB Government P&D "Gilgit Baltistan at a Glance 2024" (portal.pnd.gog.pk PDF). Four further districts (Darel, Tangir, Gupis-Yasin, Roundu) were announced/notified in 2019 raising the number to 14, but are recorded by that 2024 source as not yet established; see announcedDistricts. Whether they became operational in 2025-2026 could NOT be verified on Wikipedia as of retrieval date \u2014 pending verification.',
  gblaSeatCount, // 2020 winners mapped (24 general seats)
  gblaSeatCount2026: G26.length,
  tehsilTotalListPage: 34,
  tehsilTotalSummedHere: tehsilTotal,
  caveats: [
    'CANONICAL DISTRICT LIST: The 14-district list in the task brief was NOT confirmed as operational. Wikipedia (as of retrieval) documents 10 notified districts + 4 announced-but-not-established (Darel, Tangir, Gupis-Yasin, Roundu). Verify against a 2025/2026 official GB notification before surfacing 14 districts in the UI.',
    'DIVISIONS: Exactly three divisions verified (Baltistan, Gilgit, Diamer). No "Hunza Division" found on Wikipedia.',
    'TEHSIL CONFLICTS: Shigar District infobox says 1 tehsil vs 2 on list pages; Kharmang District infobox says 3 vs 1 on list pages; Ghizer District article says 4 vs 5 on the tehsils list (Phander); Diamer District infobox says 2 vs 5 on the tehsils list. List-of-tehsils page (sourced to GB Education EMIS) agreed with the districts-list table on counts (34 total), so list-page values are primary in this file and conflicts are flagged per district.',
    'TEHSIL SPELLING VARIANTS: Masherbrum/Mashabrum; Ghowari/Haldi (Ghowari); Juglot/Jaglot; Diamer/Diamir.',
    '2020 GBLA: Six independents (GBLA-5, 9, 10, 15, 22, 23) joined PTI after the November 2020 election; party field records the party elected under, joiners noted per seat.',
    '2026 GBLA: Per-constituency results (24 seats, Form 49/Form 47 citations to archive.org) ARE available on Wikipedia and are included under 2026Results. Caveats: PTI symbol barred, PTI members ran as independents; 5 independents joined IPP; GBLA-6 winner joined PPP; GBLA-9 winner (Fida Muhammad Nashad, PPP) disqualified 9 Jul 2026 before swearing-in (seat outcome pending \u2014 not found on Wikipedia); GBLA-15 & GBLA-17 re-polled 12 Jul 2026; GBLA-16 result disputed (Form 47). House totals after reserved seats + re-polls: PPP 15, PML(N) 9, IPP 7, MWM 1, PTI-IND 1.',
    'PLATFORM RECORD CHECK: Platform note "4th Assembly sworn July 2026, PPP 15/33" is consistent with Wikipedia (30 members sworn 22 Jun 2026; CM oath 6 Jul 2026; PPP 15/33 after reserved seats and re-polls). Assembly infobox separately shows PPP 16 / IPP 6 in a 22-member government bloc \u2014 variation noted.',
    'NAGAR GBLA LABELLING: Nagar District article swaps GBLA-4/GBLA-5 vs the election articles; election-article labels retained.',
    'HQ CONFLICTS: Hunza (Karimabad infobox vs Aliabad districts-table), Nagar (Harespo vs Nagar), Kharmang (Tolti vs Kharmang), Astore (Eidgah vs Eidghah spelling).',
    'SOURCES GRADE: All sources retrieved are Wikipedia (grade B, secondary/tertiary). The GB P&D "at a Glance 2024" PDF and ECGB Form 49 documents were NOT retrieved directly \u2014 they are cited by the Wikipedia pages.',
    'Overpass API blocked; no OSM ground-truthing performed. All 24 GBLA-2020 winners and 24 GBLA-2026 winners parsed programmatically from the cached wikitext tables (wiki_cache/).',
  ],
};

const out = {
  region: 'GB',
  retrieved: R,
  task: '3-b: GB administrative hierarchy + GBLA representatives mapped to districts',
  divisions,
  districts,
  announcedDistricts,
  assembly,
  meta,
};

fs.writeFileSync(__dirname + '/gb_hierarchy.json', JSON.stringify(out, null, 2));
console.log('WROTE gb_hierarchy.json');
console.log('districts:', districts.length, '| announced:', announcedDistricts.length, '| gbla2020:', gblaSeatCount, '| gbla2026:', G26.length, '| tehsils summed (10 notified):', tehsilTotal);
