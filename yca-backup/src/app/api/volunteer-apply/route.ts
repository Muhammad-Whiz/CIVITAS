import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

const TYPES = ['volunteer', 'ambassador', 'internship', 'partnership'];
const clean = (v: unknown, max = 2000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const type = clean(body.type, 40) || 'volunteer';
    const name = clean(body.name, 120);
    const email = clean(body.email, 200);
    const phone = clean(body.phone, 40);
    const message = clean(body.message, 4000);
    const extra = body.extra && typeof body.extra === 'object' ? JSON.stringify(body.extra) : null;
    if (!TYPES.includes(type)) {
      return NextResponse.json({ error: 'Invalid application type.' }, { status: 400 });
    }
    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required.' }, { status: 400 });
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    await db.application.create({ data: { type, name, email, phone: phone || null, message: message || null, extra } });
    return NextResponse.json({
      ok: true,
      message:
        type === 'volunteer'
          ? 'Welcome to the team-in-waiting! Our volunteer coordinator will contact you soon.'
          : 'Application received! Our team will review it and get back to you.',
    });
  } catch {
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }
}
