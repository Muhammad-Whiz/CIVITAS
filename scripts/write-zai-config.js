#!/usr/bin/env node
/**
 * Writes .z-ai-config from the ZAI_CONFIG_JSON environment variable at build time.
 * Used on Vercel: the AI Analyst API route needs the z-ai-web-dev-sdk config file,
 * and secrets must never be committed to git.
 * Locally the file already exists and this script is a no-op fallback.
 */
const fs = require("fs");
const path = require("path");

const target = path.join(process.cwd(), ".z-ai-config");
if (fs.existsSync(target)) {
  console.log("[write-zai-config] .z-ai-config already present, skipping.");
  process.exit(0);
}
const raw = process.env.ZAI_CONFIG_JSON;
if (!raw) {
  console.log("[write-zai-config] ZAI_CONFIG_JSON not set — AI Analyst will report a config error at runtime (graceful).");
  process.exit(0);
}
try {
  JSON.parse(raw);
  fs.writeFileSync(target, raw, { mode: 0o600 });
  console.log("[write-zai-config] .z-ai-config written from environment.");
} catch (e) {
  console.error("[write-zai-config] ZAI_CONFIG_JSON is not valid JSON — skipping.", e.message);
  process.exit(0);
}
