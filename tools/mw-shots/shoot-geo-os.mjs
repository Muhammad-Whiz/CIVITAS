import puppeteer from "puppeteer-core";
import sharp from "sharp";
import { mkdirSync } from "fs";

const CHROME = "/home/z/.cache/puppeteer/chrome/linux-158.0.8127.88/chrome-linux64/chrome";
const URL = "https://geo-os-eta.vercel.app";
const SHOTS = "/home/z/mw-site/public/shots/geo-os";
const OG = "/home/z/mw-site/public/og/geo-os.jpg";

const SLEEP = (ms) => new Promise((r) => setTimeout(r, ms));

async function autoScroll(page) {
  await page.evaluate(async () => {
    await new Promise((resolve) => {
      let total = 0;
      const step = 700;
      const timer = setInterval(() => {
        window.scrollBy(0, step);
        total += step;
        if (total >= Math.min(document.body.scrollHeight, 14000) || total > 16000) {
          clearInterval(timer);
          resolve();
        }
      }, 120);
    });
  });
  await SLEEP(1500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await SLEEP(1000);
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars", "--force-device-scale-factor=1"],
});

try {
  mkdirSync(SHOTS, { recursive: true });
  const page = await browser.newPage();

  await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 2 });
  await page.goto(URL, { waitUntil: "networkidle2", timeout: 90000 });
  await SLEEP(6000);
  await autoScroll(page);
  await page.screenshot({ path: `${SHOTS}/d.webp`, type: "webp", quality: 84 });
  console.log("d.webp done");

  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await SLEEP(3000);
  await page.evaluate(() => window.scrollTo(0, 0));
  await SLEEP(900);
  await page.screenshot({ path: `${SHOTS}/m.webp`, type: "webp", quality: 84 });
  console.log("m.webp done");

  await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 1 });
  await SLEEP(2500);
  const height = await page.evaluate(() => Math.min(document.body.scrollHeight, 6000));
  await page.screenshot({ path: `${SHOTS}/f.webp`, type: "webp", quality: 80, clip: { x: 0, y: 0, width: 1600, height } });
  console.log("f.webp done, height:", height);

  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await SLEEP(2500);
  await page.evaluate(() => window.scrollTo(0, 0));
  await SLEEP(800);
  const ogPng = await page.screenshot({ type: "png" });
  await sharp(ogPng).resize(1200, 630).jpeg({ quality: 88 }).toFile(OG);
  console.log("og/geo-os.jpg done");

  await page.close();
  console.log("GEO-OS capture complete");
} finally {
  await browser.close();
}
