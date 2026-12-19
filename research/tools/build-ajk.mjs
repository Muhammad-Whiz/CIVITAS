#!/usr/bin/env node
// Build /home/z/my-project/research/ajk_hierarchy.json from parsed wikitext artifacts.
import fs from 'fs';

const R = '/home/z/my-project/research/wikitext/';
const elec2021 = JSON.parse(fs.readFileSync(R + 'election2021_constituencies_raw.json', 'utf8'));
const elec2026 = JSON.parse(fs.readFileSync(R + 'election2026_constituencies_raw.json', 'utf8'));

const RET = '2026-12-19';
const S = {
  districtsOfAJK: { src: 'Wikipedia: Districts of Azad Kashmir', url: 'https://en.wikipedia.org/wiki/Districts_of_Azad_Kashmir', retrieved: RET, grade: 'B' },
  ajk: { src: 'Wikipedia: Azad Kashmir (Administrative divisions section)', url: 'https://en.wikipedia.org/wiki/Azad_Kashmir', retrieved: RET, grade: 'B' },
  tehsilsList: { src: 'Wikipedia: List of tehsils of Azad Kashmir', url: 'https://en.wikipedia.org/wiki/List_of_tehsils_of_Azad_Kashmir', retrieved: RET, grade: 'B' },
  e2021: { src: 'Wikipedia: 2021 Azad Kashmiri general election (results by constituency)', url: 'https://en.wikipedia.org/wiki/2021_Azad_Kashmiri_general_election', retrieved: RET, grade: 'B' },
  e2026: { src: 'Wikipedia: 2026 Azad Kashmiri general election (results by constituency)', url: 'https://en.wikipedia.org/wiki/2026_Azad_Kashmiri_general_election', retrieved: RET, grade: 'B' },
};
const dist = (t) => ({ src: `Wikipedia: ${t}`, url: `https://en.wikipedia.org/wiki/${t.replace(/ /g, '_')}`, retrieved: RET, grade: 'B' });

const byId2021 = Object.fromEntries(elec2021.map(r => [r.constituency, r]));
const byId2026 = Object.fromEntries(elec2026.map(r => [r.constituency, r]));

function la2021(ids) {
  return ids.map(id => ({
    constituency: id,
    name: byId2021[id].seatName,
    winner: { name: byId2021[id].winner.name, party: byId2021[id].winner.party },
  }));
}
function res2026(ids) {
  return {
    electionYear: '2026',
    source: S.e2026,
    seats: ids.map(id => {
      const r = byId2026[id];
      return {
        constituency: id,
        name: r.seatName,
        status: r.status,
        winner: r.winner ? { name: r.winner.name, party: r.winner.party } : null,
      };
    }),
  };
}

const divisions = [
  { name: 'Mirpur Division', districts: ['Mirpur', 'Kotli', 'Bhimber'], source: S.ajk },
  { name: 'Muzaffarabad Division', districts: ['Muzaffarabad', 'Hattian Bala', 'Neelum'], source: S.ajk },
  { name: 'Poonch Division', districts: ['Poonch', 'Bagh', 'Haveli', 'Sudhanoti'], source: S.ajk },
];

const districts = [
  {
    name: 'Muzaffarabad',
    division: 'Muzaffarabad Division',
    hq: 'Muzaffarabad',
    tehsils: ['Muzaffarabad', 'Nasirabad'],
    tehsilSource: 'Wikipedia: List of tehsils of Azad Kashmir',
    la: la2021(['LA-27', 'LA-28', 'LA-29', 'LA-30', 'LA-31']),
    '2026Results': res2026(['LA-27', 'LA-28', 'LA-29', 'LA-30', 'LA-31']),
    notes: 'District page "Administrative divisions" section is contradictory: infobox states 3 tehsils; prose lists an outdated pre-2009/2015 three-tehsil arrangement (Muzaffarabad, Hattian, Authmaqam — Hattian Bala and Neelum are now separate districts) and a bullet list adding "Pattika Tehsil". Canonical tehsil list taken from List of tehsils of Azad Kashmir (Muzaffarabad, Nasirabad).',
    sources: [dist('Muzaffarabad District'), S.districtsOfAJK, S.ajk, S.tehsilsList, S.e2021, S.e2026],
  },
  {
    name: 'Neelum',
    division: 'Muzaffarabad Division',
    hq: 'Athmuqam',
    tehsils: ['Athmuqam', 'Sharda'],
    tehsilSource: 'Wikipedia: Neelum District (cross-checked with List of tehsils of Azad Kashmir)',
    la: la2021(['LA-25', 'LA-26']),
    '2026Results': res2026(['LA-25', 'LA-26']),
    notes: 'District page states the district is made up of two tehsils (Athmuqam — where the district headquarters is located — and Sharda), citing ajk.gov.pk; consistent with the List of tehsils of Azad Kashmir. Districts-of-AJK page uses the display name "Neelam Valley"; constituencies are named Neelum-I/II.',
    sources: [dist('Neelum District'), S.districtsOfAJK, S.ajk, S.tehsilsList, S.e2021, S.e2026],
  },
  {
    name: 'Hattian Bala',
    division: 'Muzaffarabad Division',
    hq: 'Hattian Bala',
    tehsils: ['Hattian Bala', 'Chikkar', 'Leepa'],
    tehsilSource: 'Wikipedia: Hattian Bala District (cross-checked with List of tehsils of Azad Kashmir)',
    la: la2021(['LA-32', 'LA-33']),
    '2026Results': res2026(['LA-32', 'LA-33']),
    notes: 'LA-32 "Muzaffarabad-VI" and LA-33 "Muzaffarabad-VII" carry historical Muzaffarabad name prefixes (pre-2009 delimitation). The 2021 election page maps both to Hattian Bala District; the 2026 election page Phase II table groups LA-27..33 under a Muzaffarabad district rowspan — treated here as a table simplification, Hattian Bala attribution (2021 page, matching actual geography) retained.',
    sources: [dist('Hattian Bala District'), S.districtsOfAJK, S.ajk, S.tehsilsList, S.e2021, S.e2026],
  },
  {
    name: 'Bagh',
    division: 'Poonch Division',
    hq: 'Bagh',
    tehsils: ['Bagh', 'Dhirkot', 'Hari Ghel', 'Rera', 'Birpani'],
    tehsilSource: 'Wikipedia: List of tehsils of Azad Kashmir',
    la: la2021(['LA-14', 'LA-15', 'LA-16', 'LA-17']),
    '2026Results': res2026(['LA-14', 'LA-15', 'LA-16', 'LA-17']),
    notes: 'Conflict: district page says Bagh is subdivided into 3 tehsils (Bagh, Dhirkot, Haveli) — outdated, as Haveli Tehsil now belongs to Haveli District (carved out of Bagh area administration per Haveli District page: Haveli was promoted from Bagh). List of tehsils of Azad Kashmir lists 5 tehsils (adding Hari Ghel, Rera, Birpani); the 5-tehsil list is used.',
    sources: [dist('Bagh District'), S.districtsOfAJK, S.ajk, S.tehsilsList, S.e2021, S.e2026],
  },
  {
    name: 'Haveli',
    division: 'Poonch Division',
    hq: 'Forward Kahuta',
    tehsils: ['Haveli', 'Khurshidabad', 'Mumtazabad'],
    tehsilSource: 'Wikipedia: Haveli District (cross-checked with List of tehsils of Azad Kashmir)',
    la: [],
    '2026Results': null,
    '2026ResultsNote': 'No LA general constituency is assigned to Haveli District in the Wikipedia constituency tables (LA-1..LA-33); Haveli was only promoted to district status in 2009 and its area votes within neighbouring constituencies. 2026Results null here reflects absence of mapped constituencies, not missing election data.',
    notes: 'District page: previously a tehsil of Bagh District, promoted to district status on 1 July 2009. District page and List of tehsils both give three tehsils (Haveli, Khurshidabad, Mumtazabad). No AJK territorial LA constituency maps to this district on Wikipedia; verify against Election Commission AJK delimitation (pending).',
    sources: [dist('Haveli District'), S.districtsOfAJK, S.ajk, S.tehsilsList, S.e2021, S.e2026],
  },
  {
    name: 'Poonch',
    division: 'Poonch Division',
    hq: 'Rawalakot',
    tehsils: ['Abbaspur', 'Hajira', 'Rawalakot', 'Thorar'],
    tehsilSource: 'Wikipedia: Poonch District, Pakistan (cross-checked with List of tehsils of Azad Kashmir)',
    la: la2021(['LA-18', 'LA-19', 'LA-20', 'LA-21', 'LA-22']),
    '2026Results': res2026(['LA-18', 'LA-19', 'LA-20', 'LA-21', 'LA-22']),
    notes: 'Constituencies carry the joint name "Poonch & Sudhnoti-I..V" (LA-18..LA-22) although the election pages map them to Poonch District. 2026: polling in all five Poonch constituencies was postponed over security concerns (Express Tribune, 2026-08-07, cited on election page) — winners null pending rescheduled polls.',
    sources: [dist('Poonch District, Pakistan'), S.districtsOfAJK, S.ajk, S.tehsilsList, S.e2021, S.e2026],
  },
  {
    name: 'Sudhanoti',
    division: 'Poonch Division',
    hq: 'Pallandri',
    tehsils: ['Baloch', 'Mang', 'Pallandri', 'Trarkhel'],
    tehsilSource: 'Wikipedia: Sudhnoti District (cross-checked with List of tehsils of Azad Kashmir)',
    la: la2021(['LA-23', 'LA-24']),
    '2026Results': res2026(['LA-23', 'LA-24']),
    notes: 'Spelling variants across Wikipedia: district name Sudhnoti/Sudhanoti; tehsils Baloch/Balouch, Trarkhel/Tarar Khel; HQ Pallandri (district infobox) vs Pallandari (Districts of AJK page). Constituencies LA-23/24 carry joint name "Poonch & Sudhnoti-VI/VII". 2026: both constituencies postponed over security concerns — winners null pending rescheduled polls.',
    sources: [dist('Sudhnoti District'), S.districtsOfAJK, S.ajk, S.tehsilsList, S.e2021, S.e2026],
  },
  {
    name: 'Kotli',
    division: 'Mirpur Division',
    hq: 'Kotli',
    tehsils: ['Kotli', 'Khuiratta', 'Fatehpur Thakiala', 'Sehnsa', 'Charhoi', 'Duliah Jattan'],
    tehsilSource: 'Wikipedia: List of tehsils of Azad Kashmir',
    la: la2021(['LA-8', 'LA-9', 'LA-10', 'LA-11', 'LA-12', 'LA-13']),
    '2026Results': res2026(['LA-8', 'LA-9', 'LA-10', 'LA-11', 'LA-12', 'LA-13']),
    notes: 'Conflict: district page prose says "divided into six tehsils" but lists only four (Kotli, Charhoi, Sehnsa, Khuiratta) and its infobox count field says 4; List of tehsils of Azad Kashmir lists six (adding Fatehpur Thakiala, Duliah Jattan). Six-tehsil list used.',
    sources: [dist('Kotli District'), S.districtsOfAJK, S.ajk, S.tehsilsList, S.e2021, S.e2026],
  },
  {
    name: 'Mirpur',
    division: 'Mirpur Division',
    hq: 'Mirpur',
    tehsils: ['Mirpur', 'Dadyal', 'Islamgarh'],
    tehsilSource: 'Wikipedia: List of tehsils of Azad Kashmir',
    la: la2021(['LA-1', 'LA-2', 'LA-3', 'LA-4']),
    '2026Results': res2026(['LA-1', 'LA-2', 'LA-3', 'LA-4']),
    notes: 'Conflict: district page states "administratively subdivided into two tehsils" (citing ajk.gov.pk, accessed 2019) with sections for Mirpur and Dadyal tehsils; List of tehsils of Azad Kashmir lists three (adding Islamgarh). Three-tehsil list used. Azad Kashmir main page lists district headquarters as "New Mirpur City"; district infobox seat = Mirpur — recorded as Mirpur. Chaudhry Muhammad Yasin won two seats in 2021 (LA-10 and LA-12), which triggered by-elections in at least one of them; stored winners are the originally elected July 2021 members.',
    sources: [dist('Mirpur District'), S.districtsOfAJK, S.ajk, S.tehsilsList, S.e2021, S.e2026],
  },
  {
    name: 'Bhimber',
    division: 'Mirpur Division',
    hq: 'Bhimber',
    tehsils: ['Barnala', 'Bhimber', 'Samahni'],
    tehsilSource: 'Wikipedia: Bhimber District (cross-checked with List of tehsils of Azad Kashmir)',
    la: la2021(['LA-5', 'LA-6', 'LA-7']),
    '2026Results': res2026(['LA-5', 'LA-6', 'LA-7']),
    notes: 'District page prose says "subdivided into three tehsils" (citing archived ajk.gov.pk) and lists Barnala, Bhimber, Samahni — consistent with the List of tehsils page. The district page bullet list additionally contains a fourth stray entry "Kalri Tehsil" without prose support; excluded.',
    sources: [dist('Bhimber District'), S.districtsOfAJK, S.ajk, S.tehsilsList, S.e2021, S.e2026],
  },
];

// Refugee general seats LA-34..LA-45 (elected by Kashmiri refugees settled in Pakistan; not district-mappable)
const refugeeIds = ['LA-34', 'LA-35', 'LA-36', 'LA-37', 'LA-38', 'LA-39', 'LA-40', 'LA-41', 'LA-42', 'LA-43', 'LA-44', 'LA-45'];
const refugeeConstituencies = {
  description: 'Refugee general seats of the AJK Legislative Assembly elected by Kashmiri refugees settled in Pakistan (per Wikipedia election pages: "Jammu and Others" I–VI and "Kashmir Valley" I–VI). Not mappable to AJK districts.',
  electionYear: '2021',
  la: refugeeIds.map(id => ({ constituency: id, name: byId2021[id].seatName, winner: { name: byId2021[id].winner.name, party: byId2021[id].winner.party } })),
  source: S.e2021,
  '2026Results': { electionYear: '2026', source: S.e2026, seats: refugeeIds.map(id => { const r = byId2026[id]; return { constituency: id, name: r.seatName, status: r.status, winner: r.winner ? { name: r.winner.name, party: r.winner.party } : null }; }) },
};

const out = {
  region: 'AJK',
  retrieved: RET,
  divisions,
  districts,
  refugeeConstituencies,
  meta: {
    districtCount: districts.length,
    tehsilCount: districts.reduce((n, d) => n + (d.tehsils ? d.tehsils.length : 0), 0),
    laSeatCount: districts.reduce((n, d) => n + d.la.length, 0) + refugeeConstituencies.la.length,
    laGeneralSeatsMappedToDistricts: districts.reduce((n, d) => n + d.la.length, 0),
    refugeeGeneralSeatCount: refugeeConstituencies.la.length,
    election: {
      year: '2021',
      date: '25 July 2021',
      source: S.e2021,
      note: 'Winners stored are the originally elected members of July 2021 election per the election page results-by-constituency tables. During the 2021-2026 term some members resigned (e.g. to take executive office) and by-elections were held; per-seat by-election outcomes are NOT stored here.',
    },
    election2026: {
      year: '2026',
      dates: { phase1: '27 July 2026 (Mirpur Division)', phase2: '2 August 2026 (Muzaffarabad Division & refugee seats; LA-27/LA-28 partial polling 4 August)', phase3: '10 August 2026 (Poonch Division; re-polling 15 August in LA-15/LA-16 stations)' },
      source: S.e2026,
      summaryVerified: 'Summary table: PML(N) 25 general + 3 women reserved + 3 technocrat/ulema/overseas reserved = 31 of 53; PPP 14; JKADB 1; 38 general seats decided, 7 postponed (LA-18..LA-24, Poonch & Sudhanoti districts). Matches platform record of 13th Assembly sworn August 2026 with PML-N 31/53.',
      caveats: 'Summary table states figures are after independents joining parties; per-constituency tables give PML-N 25 / PPP 12 / JKADB 1 = 38 general wins. Postponed Poonch/Sudhanoti seats have winner: null.',
    },
    caveats: [
      'Constituency numbering differs from the tasking brief: verified Wikipedia tables show LA-1..LA-33 as AJK territorial general seats and LA-34..LA-45 as refugee general seats ("Jammu and Others" I-VI, "Kashmir Valley" I-VI). The brief assumed LA-1..41 territorial and LA-42..45 refugee; verified data stored instead.',
      'Reserved seats (women; technocrats, ulema, overseas) exist in the Assembly but are excluded per tasking (general seats only).',
      'Tehsil lists conflict across Wikipedia pages for Muzaffarabad, Bagh, Kotli and Mirpur (details in each district notes field); the dedicated List of tehsils of Azad Kashmir table is used as canonical where the district page is internally inconsistent or outdated.',
      'Haveli District has no LA territorial constituency in the Wikipedia tables (LA-1..LA-33); its la array is empty and 2026Results is null — this reflects absence of mapped constituencies, not missing data.',
      'Wikipedia is a tertiary source (grade B): all facts should be re-verified against Election Commission of AJK / AJK Government notifications before publication-grade use.',
      'Overpass API blocked in this environment; no OSM cross-verification performed.',
    ],
  },
};

fs.writeFileSync('/home/z/my-project/research/ajk_hierarchy.json', JSON.stringify(out, null, 1));
console.log('WROTE /home/z/my-project/research/ajk_hierarchy.json');
console.log('districts:', districts.length, '| tehsils:', out.meta.tehsilCount, '| LA seats mapped:', out.meta.laGeneralSeatsMappedToDistricts, '| refugee seats:', out.meta.refugeeGeneralSeatCount);
