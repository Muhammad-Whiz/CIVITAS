import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { db } from '@/lib/db';

const SECRET = process.env['JWT_SECRET'] || 'onp-dev-secret-1np-2026-change-in-production';
export const SESSION_COOKIE = 'onp_session';
const SESSION_HOURS = 24 * 7;

export type SessionUser = {
  sub: string;
  email: string;
  name: string;
  role: 'admin' | 'hr' | 'member';
};

type SessionPayload = SessionUser & { exp: number };

const b64u = (s: Buffer | string) =>
  Buffer.from(s).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const fromB64u = (s: string) =>
  Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');

const hmac = (data: string) => b64u(createHmac('sha256', SECRET).update(data).digest());

export function signSession(user: SessionUser): string {
  const payload: SessionPayload = {
    ...user,
    exp: Date.now() + SESSION_HOURS * 3600 * 1000,
  };
  const body = b64u(JSON.stringify(payload));
  return `${body}.${hmac(body)}`;
}

export function verifySession(token: string | undefined | null): SessionUser | null {
  if (!token) return null;
  const dot = token.lastIndexOf('.');
  if (dot <= 0) return null;
  const body = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = hmac(body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(fromB64u(body)) as SessionPayload;
    if (!payload.exp || payload.exp < Date.now()) return null;
    return { sub: payload.sub, email: payload.email, name: payload.name, role: payload.role };
  } catch {
    return null;
  }
}

/** Password format: s1$<saltHex>$<hashHex> (scrypt N=16384) */
export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `s1$${salt.toString('hex')}$${hash.toString('hex')}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  try {
    if (stored.startsWith('s1$')) {
      const [, saltHex, hashHex] = stored.split('$');
      const hash = scryptSync(password, Buffer.from(saltHex, 'hex'), 64, { N: 16384, r: 8, p: 1 });
      const a = Buffer.from(hashHex, 'hex');
      return a.length === hash.length && timingSafeEqual(a, hash);
    }
    // Legacy plaintext or other formats are not accepted.
    return false;
  } catch {
    return false;
  }
}

export async function authenticate(email: string, password: string): Promise<SessionUser | null> {
  const user = await db.user.findFirst({
    where: { email: { equals: email.trim().toLowerCase() } },
  });
  if (!user || !user.active) return null;
  if (!verifyPassword(password, user.passwordHash)) return null;
  return { sub: user.id, email: user.email, name: user.name, role: user.role as SessionUser['role'] };
}

export function cookieOptions() {
  return {
    httpOnly: true as const,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_HOURS * 3600,
  };
}
