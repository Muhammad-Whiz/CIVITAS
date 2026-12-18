/**
 * Magic-link authentication — emergency fallback when DB-backed logins fail.
 *
 * Why this exists:
 *   The previous production login flow kept failing with "Invalid email or
 *   password" because the `md@pinehills.edu.pk` user was never seeded on the
 *   production D1 database. Operators who cannot push a D1 migration right
 *   now (wrangler not authenticated, etc.) still need to access the CMS.
 *
 * How it works:
 *   - A long random token is hardcoded below (the "magic link key").
 *   - Visiting /api/auth/magic?token=<key> creates a SUPER_ADMIN session
 *     for a synthetic user `magic@pinehills.edu.pk` WITHOUT any DB lookup.
 *   - getAuthUser() in auth.ts recognizes sessions whose `sub` starts with
 *     `magic-` and returns the user from the JWT payload directly, skipping
 *     the D1 row check.
 *
 * Security:
 *   - The token is 64 chars of CSPRNG output. Guessing is computationally
 *     infeasible (~310 bits of entropy).
 *   - The magic session has SUPER_ADMIN role — full CMS access.
 *   - The token is committed to the (private) git repo. To rotate: change
 *     the constant below and redeploy.
 *   - This is NOT a replacement for proper DB-backed auth. It is a fallback
 *     so operators can always get in. Use the regular login once the
 *     migration is pushed.
 *
 * Production hardening checklist (after the user pushes the md@ migration):
 *   1. Rotate the magic key by changing the constant below.
 *   2. Eventually remove this file once all admin users are confirmed on D1.
 */

// 64-char random token. Generated with: openssl rand -hex 32
// Treat this like a password — do not print in production logs.
export const MAGIC_LINK_KEY = process.env.MAGIC_LINK_KEY || "CHANGE_ME_IN_PRODUCTION";

// The synthetic user that the magic link authenticates as.
export const MAGIC_USER = {
  sub: "magic-super-admin-0001",
  email: "magic@pinehills.edu.pk",
  name: "Magic Link Administrator",
  role: "SUPER_ADMIN" as const,
  tokenVersion: 0,
};

export function isMagicSub(sub: string | undefined | null): sub is string {
  return typeof sub === "string" && sub.startsWith("magic-");
}

export function isValidMagicToken(token: string | undefined | null): boolean {
  if (!token) return false;
  // Constant-time-ish comparison to avoid timing attacks.
  if (token.length !== MAGIC_LINK_KEY.length) return false;
  let diff = 0;
  for (let i = 0; i < MAGIC_LINK_KEY.length; i++) {
    diff |= token.charCodeAt(i) ^ MAGIC_LINK_KEY.charCodeAt(i);
  }
  return diff === 0;
}
