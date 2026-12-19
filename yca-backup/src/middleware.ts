import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySession, type SessionUser } from '@/lib/auth';

export const config = {
  matcher: ['/admin/:path*', '/hr/:path*', '/api/admin/:path*', '/api/hr/:path*'],
};

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const user = verifySession(token);

  const isAdminArea = pathname.startsWith('/admin');
  const isHrArea = pathname.startsWith('/hr') || pathname.startsWith('/api/hr');

  if (!user) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  if (isAdminArea && user.role !== 'admin') {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Admin role required' }, { status: 403 });
    }
    return NextResponse.redirect(new URL('/hr', req.url));
  }
  if (isHrArea && user.role !== 'hr' && user.role !== 'admin') {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'Staff role required' }, { status: 403 });
    }
    return NextResponse.redirect(new URL('/', req.url));
  }

  return NextResponse.next();
}

/** Helper for route handlers: returns the session user or null. */
export function getUser(req: NextRequest): SessionUser | null {
  return verifySession(req.cookies.get(SESSION_COOKIE)?.value);
}
