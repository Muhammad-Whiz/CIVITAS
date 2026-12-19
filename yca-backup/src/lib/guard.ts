import { NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySession, type SessionUser } from '@/lib/auth';

export function currentUser(req: NextRequest): SessionUser | null {
  return verifySession(req.cookies.get(SESSION_COOKIE)?.value);
}

export function requireRole(req: NextRequest, roles: Array<SessionUser['role']>): SessionUser | null {
  const user = currentUser(req);
  if (!user || !roles.includes(user.role)) return null;
  return user;
}
