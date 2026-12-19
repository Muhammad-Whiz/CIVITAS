// Wormhole single-file downloader — blob capture edition.
// Hooks URL.createObjectURL inside the page, clicks "Download file",
// then pulls the decrypted blob out as base64 and writes it to disk.
// Usage: node dl-blob.mjs <share-url> <out-dir>
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const CHROME_ROOT = '/home/z/.cache/puppeteer/chrome/linux-157.0.8103.78';
const exe = `${CHROME_ROOT}/chrome-linux64/chrome`;

const url = process.argv[2];
const outDir = path.resolve(process.argv[3] || '.');
fs.mkdirSync(outDir, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({
  executablePath: exe,
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--window-size=1440,1000'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 1000 });

// Hook blob creation before any page script runs.
await page.evaluateOnNewDocument(() => {
  const store = new Map();
  const orig = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (blob) => {
    const u = orig(blob);
    try {
      store.set(u, blob);
      window.__wh_blob_urls = [...store.keys()];
      window.__wh_last_size = blob.size;
    } catch {}
    return u;
  };
  window.__wh_store_has = (u) => store.has(u);
});

console.log('GOTO', url);
await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 }).catch((e) => console.log('goto warn:', e.message));
await sleep(4000);
console.log('title:', await page.title().catch(() => ''));

// Click the per-file download button (trusted click).
let clicked = false;
for (const sel of ['button::-p-text(Download file)', '::-p-text(Download file)', '::-p-text(Download all files)']) {
  try {
    const el = await page.waitForSelector(sel, { timeout: 12000 });
    if (el) {
      await el.click();
      clicked = true;
      console.log('clicked:', sel);
      break;
    }
  } catch {
    /* keep trying */
  }
}
if (!clicked) console.log('WARN: no download button found');

// Poll for a captured blob URL.
let blobUrl = null;
const t0 = Date.now();
while (Date.now() - t0 < 60000) {
  const urls = await page.evaluate(() => window.__wh_blob_urls || []);
  if (urls.length) {
    // Pick the largest tracked blob (the real file, not a tiny manifest).
    blobUrl = urls[urls.length - 1];
    break;
  }
  await sleep(1000);
}
console.log('blob urls captured:', await page.evaluate(() => window.__wh_blob_urls || []));

if (!blobUrl) {
  console.log('PAGE TEXT:', await page.evaluate(() => document.body.innerText.slice(0, 1500)));
  await browser.close();
  process.exit(1);
}

// Figure out the real filename from the page listing.
const pageName = await page
  .evaluate(() => {
    const txt = document.body.innerText;
    const m = txt.match(/^([^\n]+\.(?:jpe?g|png|webp|gif|pdf|mp4|zip|docx?|pptx?|xlsx?))\s*$/im);
    return m ? m[1] : '';
  })
  .catch(() => '');

const b64 = await page.evaluate(async (u) => {
  const blob = (window.__wh_blob_urls || []).includes(u) ? await (await fetch(u)).blob() : null;
  if (!blob) return null;
  const buf = await blob.arrayBuffer();
  const bytes = new Uint8Array(buf);
  const CHUNK = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary);
}, blobUrl);

if (!b64) {
  console.log('ERROR: could not read blob');
  await browser.close();
  process.exit(1);
}

const size = Buffer.byteLength(b64, 'base64');
console.log('blob size:', size, 'bytes');
const safeName = (pageName || 'wormhole-file').replace(/[\/\\:*?"<>|]/g, '_');
const outPath = path.join(outDir, safeName);
fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
console.log('SAVED:', outPath, fs.statSync(outPath).size, 'bytes');

await browser.close();
process.exit(0);
