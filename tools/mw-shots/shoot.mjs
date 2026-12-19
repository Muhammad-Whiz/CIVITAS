// MW portfolio capture: screenshots + meta extraction for every live project.
// Usage: node tools/mw-shots/shoot.mjs <start-index> <end-index>  (0-based, inclusive)
// Output: mw-site/public/shots/<slug>/{d,m,f}.webp  +  mw-site/data/capture.jsonl (append)
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync, appendFileSync, existsSync } from "fs";

const CHROME = "/home/z/.cache/puppeteer/chrome/linux-158.0.8127.88/chrome-linux64/chrome";
const OUT_ROOT = "/home/z/my-project/mw-site/public/shots";
const META_FILE = "/home/z/my-project/mw-site/data/capture.jsonl";

export const PROJECTS = [
  { slug: "event-check", url: "https://event-check-omega.vercel.app" },
  { slug: "sublime-minerals", url: "https://sublime-minerals.vercel.app" },
  { slug: "bukhari-minerals", url: "https://bukhari-minerals.vercel.app" },
  { slug: "whitebull-markets", url: "https://whitebull-markets.vercel.app", prod: "https://whitebullmarkets.com" },
  { slug: "terraos", url: "https://terraos-liard.vercel.app" },
  { slug: "my-project", url: "https://my-project-lemon-ten-15.vercel.app" },
  { slug: "earth-commons", url: "https://earth-commons-ruby.vercel.app" },
  { slug: "caught-on-camera", url: "https://caught-on-camera-iota.vercel.app" },
  { slug: "one-nation-pk", url: "https://one-nation-pk.vercel.app" },
  { slug: "youth-office-event-entry", url: "https://youth-office-event-entry.vercel.app" },
  { slug: "kalacourt", url: "https://kalacourt.vercel.app" },
  { slug: "phine-erp", url: "https://phine-erp.vercel.app", prod: "https://erp.pinehills.edu.pk" },
  { slug: "humaneos", url: "https://humaneos.vercel.app" },
  { slug: "harmainghanibirthday", url: "https://harmainghanibirthday.vercel.app" },
  { slug: "orsonero-coffee", url: "https://orsonero-coffee.vercel.app" },
  { slug: "pinehills-cms-2026", url: "https://pinehills-cms-2026.vercel.app" },
  { slug: "pinehills-cms", url: "https://pinehills-cms.vercel.app" },
  { slug: "amnm-app", url: "https://amnm-app.vercel.app" },
  { slug: "amnm", url: "https://amnm-mauve.vercel.app" },
  { slug: "minesheet", url: "https://minesheet.vercel.app" },
  { slug: "pine-hills-entry-test", url: "https://pine-hills-entry-test.vercel.app" },
  { slug: "pine-ledger", url: "https://pine-ledger-coral.vercel.app" },
  { slug: "pinehills", url: "https://pinehills.vercel.app" },
  { slug: "pinehills-signature", url: "https://pinehills-signature.vercel.app" },
  { slug: "whitebull", url: "https://whitebull-wheat.vercel.app" },
  { slug: "ghani-brand", url: "https://ghani-brand.vercel.app" },
  { slug: "pinehills-nursing", url: "https://pinehills-nursing.vercel.app" },
  { slug: "workspace", url: "https://workspace-0d4ce2b5-61a9-4a1a-bee8-b.vercel.app" },
  { slug: "tobalanyc", url: "https://tobalanyc.vercel.app" },
  { slug: "fitness-arena", url: "https://fitness-arena-three.vercel.app" },
  { slug: "pinehills-statcom", url: "https://pinehills-statcom.vercel.app" },
  { slug: "chiwara", url: "https://chiwara-seven.vercel.app" },
  { slug: "bikovs", url: "https://bikovs.vercel.app" },
  { slug: "kuze", url: "https://kuze-plum.vercel.app" },
  { slug: "celteka", url: "https://celteka.vercel.app" },
  { slug: "1oz-coffee", url: "https://1oz-coffee.vercel.app" },
  { slug: "1nation", url: "https://1nationpakistan.org" },
  { slug: "muffins-and-more", url: "https://muffins-and-more-demo.muhammadwhizz.workers.dev" },
  { slug: "antidote-coffee", url: "https://antidote-specialty-coffee.muhammadwhizz.workers.dev" },
  { slug: "laims-kafejnica", url: "https://laims-kafejnica.muhammadwhizz.workers.dev" },
  { slug: "kafeteeka", url: "https://kafeteeka.muhammadwhizz.workers.dev" },
];

const SLEEP = (ms) => new Promise((r) => setTimeout(r, ms));

async function autoScroll(page) {
  // walk the page to trigger lazy loading + reveal animations, then return to top
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let total = 0;
      const step = 700;
      const timer = setInterval(() => {
        window.scrollBy(0, step);
        total += step;
        if (total >= Math.min(document.body.scrollHeight, 12000) || total > 16000) {
          clearInterval(timer);
          resolve();
        }
      }, 120);
    });
  });
  await SLEEP(1200);
  await page.evaluate(() => window.scrollTo(0, 0));
  await SLEEP(900);
}

async function captureOne(browser, project) {
  const { slug, url } = project;
  const dir = `${OUT_ROOT}/${slug}`;
  const already = existsSync(`${dir}/d.webp`) && existsSync(`${dir}/m.webp`) && existsSync(`${dir}/f.webp`);
  if (already) {
    console.log(`SKIP ${slug} (already captured)`);
    return null;
  }
  mkdirSync(dir, { recursive: true });
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 2 });
    await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });
    await SLEEP(6500); // fonts, motion, reveal animations settle
    await autoScroll(page);

    // meta extraction
    const meta = await page.evaluate(() => {
      const q = (s) => document.querySelector(s);
      const attr = (el, a) => (el ? el.getAttribute(a) || "" : "");
      return {
        title: document.title || "",
        description: attr(q('meta[name="description"]'), "content") || attr(q('meta[property="og:description"]'), "content"),
        h1: (q("h1")?.textContent || "").trim().slice(0, 160),
        ogTitle: attr(q('meta[property="og:title"]'), "content"),
        themeColor: attr(q('meta[name="theme-color"]'), "content"),
        bodyBg: getComputedStyle(document.body).backgroundColor || "",
        lang: document.documentElement.lang || "",
      };
    });

    await page.screenshot({ path: `${dir}/d.webp`, type: "webp", quality: 84 });

    // mobile shot
    await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await SLEEP(3200);
    await page.evaluate(() => window.scrollTo(0, 0));
    await SLEEP(800);
    await page.screenshot({ path: `${dir}/m.webp`, type: "webp", quality: 84 });

    // full page (desktop, capped) with clip fallback for very tall pages
    await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1 });
    await SLEEP(2500);
    await autoScroll(page);
    try {
      await page.screenshot({ path: `${dir}/f.webp`, type: "webp", quality: 80, fullPage: true });
    } catch {
      const h = await page.evaluate(() => Math.min(document.body.scrollHeight, 9000));
      await page.screenshot({ path: `${dir}/f.webp`, type: "webp", quality: 78, clip: { x: 0, y: 0, width: 1600, height: Math.max(h, 1000) }, captureBeyondViewport: true });
    }

    const rec = { slug, url, prod: project.prod || null, ...meta, ok: true, at: new Date().toISOString() };
    appendFileSync(META_FILE, JSON.stringify(rec) + "\n");
    console.log(`OK ${slug} :: ${rec.title}`);
    return rec;
  } catch (err) {
    appendFileSync(META_FILE, JSON.stringify({ slug, url, ok: false, error: String(err).slice(0, 300), at: new Date().toISOString() }) + "\n");
    console.log(`FAIL ${slug} :: ${String(err).slice(0, 120)}`);
    return { slug, ok: false };
  } finally {
    await page.close().catch(() => {});
  }
}

async function main() {
  const a = Number(process.argv[2] || 0);
  const b = Number(process.argv[3] || PROJECTS.length - 1);
  mkdirSync("/home/z/my-project/mw-site/data", { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: "new",
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars", "--force-color-profile=srgb", "--font-render-hinting=none"],
    defaultViewport: { width: 1600, height: 1000, deviceScaleFactor: 2 },
  });
  for (let i = a; i <= Math.min(b, PROJECTS.length - 1); i++) {
    await captureOne(browser, PROJECTS[i]);
  }
  await browser.close();
  console.log("DONE");
}

main().catch((e) => { console.error("FATAL", e); process.exit(1); });
