import puppeteer from "puppeteer-core";
import { writeFileSync } from "node:fs";

const CHROME = "/home/z/.cache/puppeteer/chrome/linux-158.0.8127.88/chrome-linux64/chrome";
const OUT = "/home/z/mw-site/public/og/metanoia.jpg";

const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { width:1200px; height:630px; overflow:hidden; background:#0d0d0b; color:#f4f2ed;
    font-family: 'Segoe UI', system-ui, sans-serif; position:relative; }
  .grid { position:absolute; inset:0;
    background-image: linear-gradient(to right, rgba(240,180,41,.06) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(240,180,41,.06) 1px, transparent 1px);
    background-size: 56px 56px; }
  .vignette { position:absolute; inset:0; background: radial-gradient(900px 500px at 68% 50%, rgba(240,180,41,.10), transparent 70%); }
  .wrap { position:absolute; inset:0; padding:64px 72px; display:flex; flex-direction:column; justify-content:space-between; }
  .row { display:flex; align-items:center; gap:16px; font-family:'Consolas','Menlo',monospace; font-size:13px; letter-spacing:.18em; color:#9a978e; text-transform:uppercase; }
  .chip { border:1px solid #9a7a20; color:#f0b429; border-radius:999px; padding:6px 14px; }
  h1 { font-size:104px; letter-spacing:-.01em; font-weight:700; color:#f4f2ed; display:flex; align-items:center; line-height:1; margin-top:18px; }
  h1 svg { width:58px; height:58px; margin:0 10px; }
  .headline { margin-top:26px; font-size:40px; font-weight:600; color:#f4f2ed; letter-spacing:-.01em; }
  .support { margin-top:14px; font-family:'Consolas','Menlo',monospace; font-size:19px; letter-spacing:.14em; color:#f0b429; text-transform:uppercase; }
  .footer { display:flex; justify-content:space-between; align-items:flex-end; border-top:1px solid #262620; padding-top:22px; }
  .by { font-family:'Consolas','Menlo',monospace; font-size:14px; letter-spacing:.16em; color:#9a978e; text-transform:uppercase; }
  svg.diag { position:absolute; right:-140px; top:50%; transform:translateY(-50%); opacity:.9; }
</style></head><body>
  <div class="grid"></div><div class="vignette"></div>
  <svg class="diag" width="560" height="560" viewBox="0 0 560 560">
    <circle cx="280" cy="280" r="118" fill="none" stroke="#3d3413" stroke-width="1.5" stroke-dasharray="3 7"/>
    <circle cx="280" cy="280" r="182" fill="none" stroke="#3d3413" stroke-width="1.5" stroke-dasharray="2 10"/>
    <circle cx="280" cy="280" r="248" fill="none" stroke="#262620" stroke-width="1.5" stroke-dasharray="1 12"/>
    <line x1="280" y1="280" x2="398" y2="398" stroke="#9a7a20" stroke-width="1" stroke-dasharray="5 9"/>
    <line x1="280" y1="280" x2="462" y2="280" stroke="#4a3d16" stroke-width="1" stroke-dasharray="5 9"/>
    <line x1="280" y1="280" x2="98" y2="98" stroke="#4a3d16" stroke-width="1" stroke-dasharray="5 9"/>
    <line x1="280" y1="280" x2="92" y2="420" stroke="#4a3d16" stroke-width="1" stroke-dasharray="5 9"/>
    <rect x="391" y="391" width="14" height="14" fill="#161613" stroke="#f0b429" stroke-width="1.5"/>
    <rect x="455" y="273" width="14" height="14" fill="#161613" stroke="#9a7a20" stroke-width="1.5"/>
    <rect x="91" y="91" width="14" height="14" fill="#161613" stroke="#9a7a20" stroke-width="1.5"/>
    <rect x="85" y="413" width="14" height="14" fill="#161613" stroke="#9a7a20" stroke-width="1.5"/>
    <circle cx="280" cy="280" r="44" fill="#0d0d0b" stroke="#f0b429" stroke-width="1.5"/>
    <rect x="266" y="266" width="28" height="28" fill="#f0b429"/>
  </svg>
  <div class="wrap">
    <div>
      <div class="row"><span class="chip">Whiz Studio · In design</span><span>Concept Nº 001</span></div>
      <h1>META<svg viewBox="0 0 40 40"><rect x="8" y="8" width="24" height="24" fill="#f0b429"/></svg>NOIA</h1>
      <div class="headline">Rethinking the Architecture of Software.</div>
      <div class="support">48 independent systems · One connected intelligence</div>
    </div>
    <div class="footer">
      <div class="by">Muhammad Whiz — Independent Technology Builder</div>
      <div class="by" style="color:#f0b429;">muhammadwhiz.vercel.app</div>
    </div>
  </div>
</body></html>`;

const browser = await puppeteer.launch({
  executablePath: CHROME,
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--force-device-scale-factor=1"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1200, height: 630 });
await page.setContent(html, { waitUntil: "networkidle0" });
await page.screenshot({ path: OUT, type: "jpeg", quality: 90 });
await browser.close();
writeFileSync("/tmp/og-done", "ok");
console.log("OG written:", OUT);
