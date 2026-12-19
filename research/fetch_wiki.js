// Cached Wikipedia wikitext fetcher for CIVITAS research (task 3-b)
// Usage: node fetch_wiki.js <Page_title> [maxChars]
// Caches to ./wiki_cache/<safe_title>.txt ; sleeps between calls to respect rate limits.
const fs = require('fs');
const path = require('path');
const https = require('https');

const CACHE_DIR = path.join(__dirname, 'wiki_cache');
if (!fs.existsSync(CACHE_DIR)) fs.mkdirSync(CACHE_DIR, { recursive: true });

const title = process.argv[2];
const maxChars = parseInt(process.argv[3] || '20000', 10);
if (!title) { console.error('need title'); process.exit(1); }

const safe = title.replace(/[^A-Za-z0-9_-]/g, '_');
const cacheFile = path.join(CACHE_DIR, safe + '.txt');

function get(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: {
        'User-Agent': 'CIVITAS-research/1.0 (contact: research@civitas.local)',
        'Accept': 'application/json'
      }
    }, res => {
      let data = '';
      res.on('data', d => data += d);
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error', reject);
    req.setTimeout(30000, () => { req.destroy(); reject(new Error('timeout')); });
  });
}

(async () => {
  if (fs.existsSync(cacheFile)) {
    const cached = fs.readFileSync(cacheFile, 'utf8');
    console.log(cached.slice(0, maxChars));
    return;
  }
  const url = 'https://en.wikipedia.org/w/api.php?action=parse&page=' + encodeURIComponent(title) +
    '&format=json&prop=wikitext&redirects=1';
  let lastErr = null;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const { status, body } = await get(url);
      if (status !== 200) { lastErr = 'HTTP ' + status + ' :: ' + body.slice(0, 200); await sleep(5000 * attempt); continue; }
      const j = JSON.parse(body);
      if (!j.parse || !j.parse.wikitext) { lastErr = 'NO_PARSE :: ' + body.slice(0, 300); await sleep(5000 * attempt); continue; }
      const text = j.parse.wikitext['*'];
      const realTitle = j.parse.title;
      const header = '###PAGE:' + realTitle + '\n';
      fs.writeFileSync(cacheFile, header + text);
      console.log(header + text.slice(0, maxChars));
      return;
    } catch (e) { lastErr = e.message; await sleep(6000 * attempt); }
  }
  console.log('FETCH_FAILED: ' + title + ' :: ' + lastErr);
  process.exit(2);
})();

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
