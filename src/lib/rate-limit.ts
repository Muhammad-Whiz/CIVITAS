/**
 * KV-backed rate limiter for Cloudflare Workers.
 * Uses the RATELIMIT KV namespace (binding: "RATELIMIT") for shared state
 * across all Worker isolates. Sliding-window with block-after-limit.
 *
 * IMPORTANT: This is async (unlike the old in-memory version).
 * All callers must `await rateLimit(...)`.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";

export type RateLimitResult = { allowed: boolean; remaining: number; retryAfterSec: number };

interface KVLike {
  get(key: string, options?: { type?: "json" | "text" }): Promise<unknown>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

let cachedKV: KVLike | null = null;

async function getKV(): Promise<KVLike | null> {
  if (cachedKV) return cachedKV;
  try {
    const ctx = await getCloudflareContext();
    const kv = (ctx.env as unknown as { RATELIMIT?: KVLike }).RATELIMIT;
    if (kv) {
      cachedKV = kv;
      return kv;
    }
  } catch {
    // Not on Workers
  }
  // Fallback: check process.env (some Workers contexts)
  try {
    const envKV = (process.env as unknown as { RATELIMIT?: KVLike }).RATELIMIT;
    if (envKV) {
      cachedKV = envKV;
      return envKV;
    }
  } catch {
    // ignore
  }
  return null;
}

/**
 * Sliding-window rate limiter backed by Cloudflare KV.
 * - Key format: `rl:{route}:{ip}`
 * - Value: JSON array of timestamps (hits within window)
 * - If hits >= limit → blocked for blockSec
 * - KV is eventually-consistent (up to 60s), so this is approximate
 *   but sufficient for brute-force protection on a school website.
 *
 * Fallback: if KV is unavailable, falls back to in-memory (per-isolate).
 */
// In-memory fallback (used when KV is not available, e.g. local dev)
const memBuckets = new Map<string, { hits: number[]; blockedUntil?: number }>();

export async function rateLimit(
  key: string,
  opts?: { limit?: number; windowSec?: number; blockSec?: number },
): Promise<RateLimitResult> {
  const limit = opts?.limit ?? 10;
  const windowSec = opts?.windowSec ?? 60;
  const blockSec = opts?.blockSec ?? 300;
  const now = Date.now();
  const windowMs = windowSec * 1000;

  // Try KV first
  const kv = await getKV();
  if (kv) {
    try {
      return await kvRateLimit(kv, key, limit, windowSec, blockSec, now);
    } catch (e) {
      // KV error — fall through to in-memory
      console.error("[rateLimit] KV error, falling back to in-memory:", e);
    }
  }

  // In-memory fallback
  return memRateLimit(key, limit, windowMs, blockSec * 1000, now);
}

async function kvRateLimit(
  kv: KVLike,
  key: string,
  limit: number,
  windowSec: number,
  blockSec: number,
  now: number,
): Promise<RateLimitResult> {
  const kvKey = `rl:${key}`;
  const blockKey = `rl-block:${key}`;

  // Check if currently blocked
  const blockData = await kv.get(blockKey, { type: "json" }) as { until?: number } | null;
  if (blockData?.until && blockData.until > now) {
    return { allowed: false, remaining: 0, retryAfterSec: Math.ceil((blockData.until - now) / 1000) };
  }

  // Get current hits
  const data = await kv.get(kvKey, { type: "json" }) as { hits?: number[] } | null;
  const hits = (data?.hits ?? []).filter((t) => now - t < windowSec * 1000);

  if (hits.length >= limit) {
    // Block: set block key with TTL
    await kv.put(blockKey, JSON.stringify({ until: now + blockSec * 1000 }), { expirationTtl: blockSec });
    return { allowed: false, remaining: 0, retryAfterSec: blockSec };
  }

  // Record this hit
  hits.push(now);
  // Keep only last `limit * 2` hits to prevent unbounded growth
  const trimmedHits = hits.slice(-limit * 2);
  await kv.put(kvKey, JSON.stringify({ hits: trimmedHits }), { expirationTtl: windowSec * 2 });

  return { allowed: true, remaining: limit - hits.length, retryAfterSec: 0 };
}

function memRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  blockMs: number,
  now: number,
): RateLimitResult {
  let bucket = memBuckets.get(key);
  if (!bucket) {
    bucket = { hits: [] };
    memBuckets.set(key, bucket);
  }

  if (bucket.blockedUntil && bucket.blockedUntil > now) {
    return { allowed: false, remaining: 0, retryAfterSec: Math.ceil((bucket.blockedUntil - now) / 1000) };
  }

  bucket.hits = bucket.hits.filter((t) => now - t < windowMs);

  if (bucket.hits.length >= limit) {
    bucket.blockedUntil = now + blockMs;
    return { allowed: false, remaining: 0, retryAfterSec: Math.ceil(blockMs / 1000) };
  }

  bucket.hits.push(now);
  if (memBuckets.size > 5000) {
    for (const [k, b] of memBuckets) {
      if (b.hits.every((t) => now - t > windowMs) && (!b.blockedUntil || b.blockedUntil < now))
        memBuckets.delete(k);
    }
  }
  return { allowed: true, remaining: limit - bucket.hits.length, retryAfterSec: 0 };
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}
