import puppeteer from "puppeteer-core";
import { writeFileSync } from "node:fs";
const CHROME = "/home/z/.cache/puppeteer/chrome/linux-158.0.8127.88/chrome-linux64/chrome";
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
* { margin:0; padding:0; box-sizing:border-box; }
body { width:1200px; height:630px; overflow:hidden; background:#0d0d0b; color:#f4f2ed; font-family:'Segoe UI', system-ui, sans-serif; position:relative; }
.grid { position:absolute; inset:0; background-image: linear-gradient(to right, rgba(240,180,41,.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(240,180,41,.06) 1px, transparent 1px); background-size:56px 56px; }
.vignette { position:absolute; inset:0; background: radial-gradient(900px 500px at 68% 50%, rgba(240,180,41,.10), transparent 70%); }
.wrap { position:absolute; inset:0; padding:64px 72px; display:flex; flex-direction:column; justify-content:space-between; }
.row { display:flex; align-items:center; gap:16px; font-family:'Consolas','Menlo',monospace; font-size:13px; letter-spacing:.18em; color:#9a978e; text-transform:uppercase; }
.chip { border:1px solid #9a7a20; color:#f0b429; border-radius:999px; padding:6px 14px; }
.chip.plain { border-color:#33312a; color:#9a978e; }
h1 { font-size:96px; letter-spacing:-.01em; font-weight:700; color:#f4f2ed; display:flex; align-items:center; line-height:1; margin-top:18px; }
h1 svg { margin:0 14px; }
.headline { margin-top:26px; font-size:38px; font-weight:600; color:#f4f2ed; letter-spacing:-.01em; }
.support { margin-top:14px; font-family:'Consolas','Menlo',monospace; font-size:19px; letter-spacing:.14em; color:#f0b429; text-transform:uppercase; }
.footer { display:flex; justify-content:space-between; align-items:flex-end; border-top:1px solid #262620; padding-top:22px; }
.by { font-family:'Consolas','Menlo',monospace; font-size:14px; letter-spacing:.16em; color:#9a978e; text-transform:uppercase; }
.honest { font-family:'Consolas','Menlo',monospace; font-size:13px; letter-spacing:.12em; color:#9a978e; text-transform:uppercase; }
</style></head><body>
<div class="grid"></div><div class="vignette"></div>
<div class="wrap">
  <div class="row"><span>Whiz Studio · Research &amp; Development</span><span class="chip">Status: In research &amp; development</span><span class="chip plain">Concept Nº 002</span></div>
  <div>
    <h1>AWON<svg width="52" height="52" viewBox="0 0 52 52"><circle cx="26" cy="26" r="19" fill="none" stroke="#f0b429" stroke-width="3"/></svg>OS</h1>
    <div class="headline">The intelligent computing environment.</div>
    <div class="support">AI-native computing. Specialized agents. Digital workers.</div>
  </div>
  <div class="footer"><span class="by">Designed and engineered by Muhammad Whiz</span><span class="honest">Described as designed — not claimed as shipped</span></div>
</div>
</body></html>`;
const browser = await puppeteer.launch({ executablePath: CHROME, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "load", timeout: 30000 });
const shot = await page.screenshot({ type: "jpeg", quality: 88 });
writeFileSync("/home/z/mw-site/public/og/awon.jpg", shot);
console.log("wrote awon", shot.length, "bytes");
await browser.close();
