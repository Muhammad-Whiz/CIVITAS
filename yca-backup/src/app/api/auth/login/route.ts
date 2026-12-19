import { NextRequest, NextResponse } from 'next/server';
import { authenticate, signSession, SESSION_COOKIE, cookieOptions } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }
    const user = await authenticate(String(email), String(password));
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }
    const res = NextResponse.json({ ok: true, user, redirect: user.role === 'admin' ? '/admin' : '/hr' });
    res.cookies.set(SESSION_COOKIE, signSession(user), cookieOptions());
    return res;
  } catch {
    return NextResponse.json({ error: 'Sign in failed. Please try again.' }, { status: 500 });
  }
}
