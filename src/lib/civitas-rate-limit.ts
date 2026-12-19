// CIVITAS rate limiter — in-memory sliding window (sandbox stack: local memory caching, no external middleware).
// Separate from the platform's KV-backed limiter (src/lib/rate-limit.ts) which serves the admin API.
type Bucket = { hits: number[]; };
const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, limit = 60, windowMs = 60_000): { ok: boolean; remaining: number; retryAfterMs: number } {
  const now = Date.now();
  const b = buckets.get(key) ?? { hits: [] };
  b.hits = b.hits.filter((t) => now - t < windowMs);
  if (b.hits.length >= limit) {
    buckets.set(key, b);
    const oldest = b.hits[0] ?? now;
    return { ok: false, remaining: 0, retryAfterMs: Math.max(0, windowMs - (now - oldest)) };
  }
  b.hits.push(now);
  buckets.set(key, b);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) {
      if (v.hits.every((t) => now - t >= windowMs)) buckets.delete(k);
      if (buckets.size <= 4000) break;
    }
  }
  return { ok: true, remaining: limit - b.hits.length, retryAfterMs: 0 };
}

export function rateLimitHeaders(res: Response, rl: { ok: boolean; remaining: number; retryAfterMs: number }): Response {
  const out = new Response(res.body, res);
  out.headers.set("X-RateLimit-Remaining", String(rl.remaining));
  if (!rl.ok) {
    out.headers.set("Retry-After", String(Math.ceil(rl.retryAfterMs / 1000)));
  }
  return out;
}

export function clientKey(req: Request, scope: string): string {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  return `${scope}:${ip}`;
}
