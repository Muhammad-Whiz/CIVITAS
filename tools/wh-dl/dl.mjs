// Wormhole share downloader — puppeteer-core + native CDP downloads.
// Usage: node dl.mjs <share-url> <out-dir>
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

const cdp = await page.createCDPSession();
await cdp.send('Browser.setDownloadBehavior', {
  behavior: 'allow',
  downloadPath: outDir,
  eventsEnabled: true,
});
// Debug: surface every download lifecycle event Chrome fires.
cdp.on('Browser.downloadWillBegin', (e) => console.log('DL BEGIN:', JSON.stringify(e)));
cdp.on('Browser.downloadProgress', (e) => console.log('DL PROGRESS:', JSON.stringify(e)));
try {
  await cdp.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: outDir });
} catch (e) {
  console.log('Page.setDownloadBehavior unsupported:', e.message);
}

const seen = new Set(fs.readdirSync(outDir));
const waitForNewFiles = async (timeoutMs, minCount = 1) => {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const files = fs.readdirSync(outDir).filter((f) => !seen.has(f) && !f.endsWith('.crdownload'));
    if (files.length >= minCount) {
      // give writer a moment to finish
      await sleep(1500);
      return files;
    }
    await sleep(500);
  }
  return fs.readdirSync(outDir).filter((f) => !seen.has(f));
};

console.log('GOTO', url);
await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 }).catch((e) => console.log('goto warn:', e.message));
await sleep(3000);

const dump = async (tag) => {
  const title = await page.title().catch(() => '');
  console.log(`[${tag}] title=${title}`);
};

await dump('loaded');

// Preferred: the per-file "Download file" button (receive page for 1 file)
// Then the "Download all files" button (multi-file receive page).
let clicked = false;
for (const sel of [
  'button::-p-text(Download file)',
  '::-p-text(Download file)',
  '::-p-text(Download all files)',
  '::-p-text(Download all)',
]) {
  try {
    const el = await page.waitForSelector(sel, { timeout: 10000 });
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

if (!clicked) {
  // Last resort: exact "Download" buttons only, scoped to buttons.
  console.log('fallback: generic button clicks');
  const items = await page.$$('button::-p-text(Download)');
  console.log('download buttons found:', items.length);
  for (const item of items.slice(0, 5)) {
    try {
      await item.click();
      await sleep(1500);
      const sofar = fs.readdirSync(outDir).filter((f) => !f.endsWith('.crdownload'));
      if (sofar.length) {
        console.log('landed after click:', sofar);
        break;
      }
    } catch {
      /* ignore */
    }
  }
}

const files = await waitForNewFiles(90000, 1);
console.log('DOWNLOAD COMPLETE:', files);

// If still nothing, dump visible texts to debug
if (!files.length) {
  const text = await page.evaluate(() => document.body.innerText.slice(0, 2000));
  console.log('PAGE TEXT:', text);
}

await browser.close();
process.exit(files.length ? 0 : 1);
