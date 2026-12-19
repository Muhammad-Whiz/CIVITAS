// KP NA historical winners extractor (2002/2008/2013/2018)
// Source: Wikipedia constituency pages cached in research/cache/na_history/
import fs from 'fs';
import path from 'path';

const DIR = '/home/z/my-project/research/cache/na_history';
const YEARS = ['2002', '2008', '2013', '2018'];

// ---------- wikitext helpers ----------
function stripComments(s) { return s.replace(/<!--[\s\S]*?-->/g, ''); }

function stripRefs(s) {
  // remove <ref ...>...</ref> and <ref .../> and <ref>...</ref>
  let out = s.replace(/<ref[^>]*\/>/g, '');
  out = out.replace(/<ref[\s\S]*?<\/ref>/g, '');
  out = out.replace(/<ref[^>]*>/g, '');
  return out;
}

// brace-aware: extract full templates starting at index i (must point at '{{')
function extractTemplate(s, i) {
  let depth = 0, j = i;
  while (j < s.length - 1) {
    if (s[j] === '{' && s[j + 1] === '{') { depth += 2; j += 2; continue; }
    if (s[j] === '}' && s[j + 1] === '}') { depth -= 2; j += 2; if (depth <= 0) return s.slice(i, j); continue; }
    j += 1;
  }
  return s.slice(i);
}

function parseTemplateParams(tpl) {
  // tpl like {{Name|k=v|k=v}} ; split at top level pipes
  const inner = tpl.slice(2, -2);
  // template name = up to first top-level pipe
  let depth = 0, nameEnd = -1;
  for (let i = 0; i < inner.length; i++) {
    const c = inner[i];
    if (c === '{') depth += 1;
    else if (c === '}') depth -= 1;
    else if (c === '|' && depth === 0) { nameEnd = i; break; }
  }
  const name = (nameEnd === -1 ? inner : inner.slice(0, nameEnd)).trim();
  const body = nameEnd === -1 ? '' : inner.slice(nameEnd + 1);
  const params = {};
  depth = 0; let cur = '', key = null, kDepth = 0;
  const parts = [];
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (c === '{') { depth += 1; cur += c; }
    else if (c === '}') { depth -= 1; cur += c; }
    else if (c === '|' && depth === 0) { parts.push(cur); cur = ''; }
    else cur += c;
  }
  parts.push(cur);
  for (const p of parts) {
    const m = p.match(/^\s*([^=]+?)\s*=\s*([\s\S]*)$/);
    if (m) params[m[1].trim()] = m[2].trim();
    else params['_' + (key ? key : 'anon' + Math.random())] = p.trim();
  }
  return { name: name.trim(), params };
}

function cleanLinkChain(v, { wantParty = false } = {}) {
  // v: raw param value possibly with [[File:..]] [[Target|display]] '''bold''' {{efn}}
  let s = stripRefs(String(v));
  // remove html comments
  s = s.replace(/<!--[\s\S]*?-->/g, '');
  // remove efn/refn note templates (brace-aware removal)
  let changed = true;
  while (changed) {
    changed = false;
    const m = s.match(/\{\{\s*(efn|efn-ur|refn|notelist|hb)\b/i);
    if (m) {
      const i = m.index;
      const full = extractTemplate(s, i);
      s = s.slice(0, i) + s.slice(i + full.length);
      changed = true;
    }
  }
  s = s.replace(/'''/g, '').replace(/''/g, '');
  s = s.replace(/<sup>[\s\S]*?<\/sup>/g, '');
  // gather links
  const links = [];
  const re = /\[\[([^\][|]*)(?:\|([\s\S]*?))?\]\]/g;
  let m;
  while ((m = re.exec(s))) {
    const target = m[1].trim();
    const display = m[2] ? m[2].split('|').pop().trim() : target;
    if (/^(File|Image|Flag|File:|Image:)/i.test(target)) continue;
    links.push({ target, display });
  }
  let out;
  if (links.length) {
    const pick = links[links.length - 1];
    if (wantParty) out = pick.target;
    else out = /\(/.test(pick.target) && pick.display ? pick.display : pick.display || pick.target;
  } else {
    out = s.replace(/\[[^\]]*\]/g, '').trim(); // strip [http..] links
  }
  return out.replace(/\s+/g, ' ').trim();
}

function parseVotes(v) {
  if (v == null) return null;
  const s = String(v).replace(/'''/g, '').replace(/{{[^}]*}}/g, '').trim();
  const m = s.match(/[\d][\d,]{2,}\d|^\d{1,3}$/);
  if (!m) return null;
  const n = parseInt(m[0].replace(/,/g, ''), 10);
  return Number.isFinite(n) ? n : null;
}

// ---------- election box extraction ----------
function extractBoxes(text) {
  const boxes = [];
  const re = /\{\{\s*(Election box begin[^|}]*)\|/g;
  let m;
  while ((m = re.exec(text))) {
    const i = m.index;
    const full = extractTemplate(text, i); // the begin template itself (may contain ref inside title)
    // find end of box: next {{Election box end}} template (brace-aware)
    const endIdx = text.indexOf('{{Election box end}}', i + full.length);
    const bodyEnd = endIdx === -1 ? i + 4000 : endIdx + '{{Election box end}}'.length;
    const body = text.slice(i, bodyEnd);
    boxes.push({ begin: full, body });
  }
  return boxes;
}

function parseBox(box) {
  const { begin, body } = box;
  const titleM = begin.match(/title\s*=\s*([\s\S]*)$/);
  let title = titleM ? titleM[1] : '';
  title = stripRefs(title).trim();
  // year detection
  let year = null, kind = 'general';
  const yl = title.match(/\[\[\s*(\d{4})\s+Pakistani general election/) || title.match(/\[\[(\d{4}) Pakistani/);
  if (yl) year = yl[1];
  if (!year) {
    const by = title.match(/(\d{4})\s*by-election/i);
    if (by) { year = by[1]; kind = 'by-election'; }
  }
  if (!year) {
    const plain = title.match(/\b(2002|2008|2013|2018|2022|2024|2025)\b/);
    if (plain) { year = plain[1]; if (/by-election/i.test(title)) kind = 'by-election'; }
  }
  // constituency label: text after last ']]' before '<ref'/end of title
  let label = title;
  const ci = label.lastIndexOf(']]');
  if (ci >= 0) label = label.slice(ci + 2);
  label = label.replace(/^[\s:]*/, '').split(/\{\{|\[\[|\n/)[0].trim();
  label = label.replace(/\s*<ref.*/i, '').replace(/\s*\}\}.*/, '').trim();
  // candidates
  const cands = [];
  const re = /\{\{\s*(Election box [a-z ]*)/g;
  let mm;
  while ((mm = re.exec(body))) {
    const tpl = extractTemplate(body, mm.index);
    if (/Election box (begin|end|majority|turnout|total|rejected|registered|gain|hold|swing|valid)/i.test(tpl) && !/candidate/i.test(tpl)) continue;
    const { name, params } = parseTemplateParams(tpl);
    if (!/candidate/i.test(name)) continue;
    const isWinner = /winning/i.test(name);
    const cand = cleanLinkChain(params.candidate || '');
    if (!cand || /^others\b/i.test(cand)) { continue; }
    cands.push({
      isWinner,
      name: cand,
      party: params.party ? cleanLinkChain(params.party, { wantParty: true }) : null,
      votes: parseVotes(params.votes),
      rawVotes: String(params.votes || '').replace(/'''/g, '').trim(),
    });
  }
  return { year, kind, label, title: title.slice(0, 160), cands };
}

// ---------- era member table parsing ----------
function parseMemberTables(text) {
  // returns [{era, rows:[{year, member, party}]}]
  const out = [];
  const re = /^\s*(={2,4})\s*([^=\n][^\n]*?)\s*={2,4}\s*$/gm;
  const headers = [];
  let m;
  while ((m = re.exec(text))) headers.push({ level: m[1].length, title: m[2].trim(), pos: m.index });
  for (let h = 0; h < headers.length; h++) {
    const H = headers[h];
    if (!/^\d{4}(–\d{4})?:/.test(H.title)) continue;
    const end = h + 1 < headers.length ? headers[h + 1].pos : text.length;
    const sec = text.slice(H.pos, end);
    if (!sec.includes('{|')) continue;
    const rows = [];
    const rowSplit = sec.split(/^\|-\s*$/m);
    for (const row of rowSplit.slice(1)) {
      if (!/\[\[\d{4} /.test(row) && !/\|\|\s*\d{4}/.test(row)) continue;
      const ym = row.match(/\[\[\s*(\d{4})\s+Pakistani general election/) || row.match(/\|\|\s*\[\[\s*(\d{4})\b/) || row.match(/\|\|\s*(\d{4})\b/);
      if (!ym) continue;
      const year = ym[1];
      // member: first wikilink after the year occurrence
      const afterYear = row.slice(row.indexOf(ym[0]) + ym[0].length);
      const links = [];
      const re2 = /\[\[([^\][|]*)(?:\|([\s\S]*?))?\]\]/g;
      let m2;
      while ((m2 = re2.exec(afterYear))) {
        const target = m2[1].trim();
        if (/^(File|Image)/i.test(target)) continue;
        links.push({ target, display: m2[2] ? m2[2].split('|').pop().trim() : target });
      }
      if (!links.length) continue;
      const member = /\(/.test(links[0].target) ? (links[0].display || links[0].target.replace(/\s*\(.*?\)\s*$/, '')) : links[0].display;
      let party = null;
      if (links.length > 1) party = links[links.length - 1].target;
      if (/TBC/i.test(row) && !party) continue;
      rows.push({ year, member, party });
    }
    if (rows.length) out.push({ era: H.title, rows });
  }
  return out;
}

// ---------- prose winner parsing ----------
function parseProseWinners(text) {
  const out = [];
  const re = /^\s*(={2,4})\s*([^=\n]*?)\s*={2,4}\s*$/gm;
  const headers = [];
  let m;
  while ((m = re.exec(text))) headers.push({ level: m[1].length, title: m[2].trim(), pos: m.index });
  for (let h = 0; h < headers.length; h++) {
    const H = headers[h];
    const ym = H.title.match(/(2002|2008|2013|2018)/);
    if (!ym) continue;
    if (!/election/i.test(H.title) && !/Election/i.test(text.slice(H.pos, H.pos + 12))) continue;
    const end = h + 1 < headers.length ? headers[h + 1].pos : text.length;
    let sec = stripRefs(text.slice(H.pos, end));
    sec = sec.replace(/\{\{Election box[\s\S]*?\{\{Election box end\}\}/g, ''); // drop boxes; prose only
    if (/\{\{Election box begin/.test(sec)) sec = sec.split('{{Election box begin')[0];
    // sentences mentioning a win
    const sentRe = /([^\n.]{0,220}?)\s+won\s+([^\n.]{0,200})\./g;
    let sm;
    while ((sm = sentRe.exec(sec))) {
      let subject = sm[1];
      const rest = sm[2];
      if (/stood|was won|seats were|candidate won the/i.test(subject) && !/\[\[/.test(subject)) { /* may still parse */ }
      // extract name: last wikilink in subject, else leading text
      const links = [];
      const re2 = /\[\[([^\][|]*)(?:\|([\s\S]*?))?\]\]/g;
      let m2;
      while ((m2 = re2.exec(subject))) {
        const target = m2[1].trim();
        if (/^(File|Image|Category)/i.test(target)) continue;
        links.push({ target, display: m2[2] ? m2[2].split('|').pop().trim() : target });
      }
      let name = null;
      if (links.length) {
        const pick = links[links.length - 1];
        name = /\(/.test(pick.target) ? (pick.display || pick.target.replace(/\s*\(.*?\)\s*$/, '')) : pick.display;
      } else {
        let t = subject.replace(/^(general elections were held[^,]*[,.]?|.*?held on [^.]*)\.?\s*/i, '');
        t = t.replace(/.*?\b([A-Z][\w'’\-\.]*(?:\s+(?:of|an|a)\b[^,]*)?)/, '');
        name = null; // rely on fallback below
      }
      // votes: "with N votes" (total) vs "by N votes" (margin)
      let votes = null, votesKind = null;
      const withM = rest.match(/with\s+([\d,]+)\s+votes/i);
      const byM = rest.match(/by\s+([\d,]+)\s+votes/i);
      if (withM) { votes = parseInt(withM[1].replace(/,/g, ''), 10); votesKind = 'total'; }
      else if (byM) { votes = parseInt(byM[1].replace(/,/g, ''), 10); votesKind = 'margin'; }
      const party = /independent candidate/i.test(sm[0]) ? 'Independent' : null;
      out.push({ year: ym[1], header: H.title, name, votes, votesKind, party,
        subjectRaw: subject.slice(-120).trim(), rest: rest.slice(0, 120).trim() });
    }
  }
  return out;
}

// ---------- main ----------
const files = fs.readdirSync(DIR).filter(f => /^NA-.*\.txt$/.test(f));
const report = [];
for (const f of files.sort()) {
  const pageTitle = f.replace(/\.txt$/, '').replace(/_/g, ' ');
  const text = stripComments(fs.readFileSync(path.join(DIR, f), 'utf8'));
  const boxes = extractBoxes(text).map(parseBox);
  const members = parseMemberTables(text);
  const prose = parseProseWinners(text);
  report.push({ page: pageTitle, boxes, members, prose });
}
fs.writeFileSync('/tmp/kp_parsed.json', JSON.stringify(report, null, 1));
// summary print
for (const r of report) {
  const yrs = {};
  for (const b of r.boxes) {
    if (!b.year) { yrs['?'] = (yrs['?'] || 0) + 1; continue; }
    const k = b.year + (b.kind === 'by-election' ? '-bye' : '');
    yrs[k] = (yrs[k] || 0) + 1;
  }
  console.log(r.page + '  boxes:' + JSON.stringify(yrs) + '  eras:' + r.members.map(x => x.era).join(' | ').slice(0, 90));
}
