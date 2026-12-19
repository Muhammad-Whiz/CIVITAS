/**
 * In-memory sliding-window rate limiter for failed admin logins.
 * Keyed by client IP. Resets when the process restarts — acceptable
 * for this deployment; brute-force protection is the goal, not
 * distributed accounting.
 */

const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_FAILURES = 5;

const failures = new Map<string, number[]>();

function pruneStamps(stamps: number[], now: number): number[] {
  return stamps.filter((t) => now - t < WINDOW_MS);
}

/** Best-effort client IP extraction (works behind proxies / Caddy). */
export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first;
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

/** True when this IP already has MAX_FAILURES failures inside the window. */
export function isLoginBlocked(ip: string): boolean {
  const now = Date.now();
  const stamps = pruneStamps(failures.get(ip) ?? [], now);
  failures.set(ip, stamps);
  return stamps.length >= MAX_FAILURES;
}

/** Seconds until the block lifts (rounded up); 0 when not blocked. */
export function unblockAfterSeconds(ip: string): number {
  const now = Date.now();
  const stamps = pruneStamps(failures.get(ip) ?? [], now);
  if (stamps.length < MAX_FAILURES) return 0;
  const oldest = Math.min(...stamps);
  const remainingMs = WINDOW_MS - (now - oldest);
  return Math.max(1, Math.ceil(remainingMs / 1000));
}

export function recordLoginFailure(ip: string): void {
  const now = Date.now();
  const stamps = pruneStamps(failures.get(ip) ?? [], now);
  stamps.push(now);
  failures.set(ip, stamps);
}

export function clearLoginFailures(ip: string): void {
  failures.delete(ip);
}
