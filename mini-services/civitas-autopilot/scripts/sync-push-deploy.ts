/**
 * CIVITAS autopilot — sync, push (append-only, NEVER force) and deploy.
 * 1. rsync public/data + civitas src from dev workspace into the canonical clone
 * 2. git add/commit/push origin main
 * 3. vercel deploy --prod
 */
import { execSync } from "child_process";
import fs from "fs";
import path from "path";

const REPO = "/home/z/civitas-repo";
const PROJECT = "/home/z/my-project";

function sh(cmd: string, opts: { cwd?: string; quiet?: boolean } = {}) {
  try {
    const out = execSync(cmd, { cwd: opts.cwd, encoding: "utf8", timeout: 480000, env: { ...process.env } });
    if (!opts.quiet) console.log(`[sh] ${cmd.slice(0, 90)} -> ok`);
    return out;
  } catch (e: any) {
    const msg = (e.stderr || e.stdout || e.message || "").toString().slice(-500);
    console.error(`[sh] FAILED: ${cmd.slice(0, 90)}\n${msg}`);
    throw e;
  }
}

function readVault(file: string): string {
  const txt = fs.readFileSync(path.join("/home/z/.civitas-credentials", file), "utf8");
  const m = txt.match(/^(?:GITHUB_TOKEN|VERCEL_TOKEN)=(.+)$/m);
  if (!m) throw new Error(`missing token in ${file}`);
  return m[1].trim();
}

function main() {
  // 1. sync data + code (only CIVITAS-owned paths; trailing slash = contents only)
  const syncPairs: [string, string][] = [
    [path.join(PROJECT, "public/data/cities.json"), path.join(REPO, "public/data/cities.json")],
    [path.join(PROJECT, "public/data/geo/cities.geojson"), path.join(REPO, "public/data/geo/cities.geojson")],
    [path.join(PROJECT, "public/data/elections.json"), path.join(REPO, "public/data/elections.json")],
    [path.join(PROJECT, "public/data/timeline.json"), path.join(REPO, "public/data/timeline.json")],
    [path.join(PROJECT, "src/components/civitas/"), path.join(REPO, "src/components/civitas/")],
    [path.join(PROJECT, "src/app/api/civitas/"), path.join(REPO, "src/app/api/civitas/")],
  ];
  for (const [src, dst] of syncPairs) {
    sh(`rsync -a --delete ${JSON.stringify(src)} ${JSON.stringify(dst)}`);
  }

  // 1b. author identity must map to the deploy team (append-only history)
  sh('git config user.name "Muhammad-Whiz" && git config user.email "hammad.primary@gmail.com"', { cwd: REPO, quiet: true });

  // 2. git push (append-only)
  sh("git add -A", { cwd: REPO });
  let changes = "";
  try {
    changes = sh("git status --porcelain", { cwd: REPO, quiet: true });
  } catch { /* noop */ }
  if (!changes.trim()) {
    console.log("[sync-push-deploy] nothing to commit — repo already current");
    return;
  }
  const stamp = new Date().toISOString().slice(0, 16).replace("T", " ");
  const addedCities = changes.match(/cities\.json/)?.[0] ? "cities expansion" : "data";
  sh(`git commit -m "autopilot ${stamp}: ${addedCities} + civitas sync (append-only)"`, { cwd: REPO });
  sh("git push origin main", { cwd: REPO });

  // 3. deploy
  const vt = readVault("vercel.env");
  sh(`vercel deploy --prod --yes --token="${vt}"`, { cwd: REPO, quiet: false });
  console.log("[sync-push-deploy] deployed to production");
}

main();
