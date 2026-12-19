import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!requireRole(req, ['admin', 'hr'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const events = await db.event.findMany({ orderBy: [{ order: 'asc' }, { date: 'asc' }] });
  return NextResponse.json(events);
}

export async function POST(req: NextRequest) {
  if (!requireRole(req, ['admin', 'hr'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const b = await req.json();
  const title = (b.title || '').trim();
  if (!title) return NextResponse.json({ error: 'Title is required.' }, { status: 400 });
  const event = await db.event.create({
    data: {
      title,
      description: b.description || null,
      venue: b.venue || null,
      date: b.date ? new Date(b.date) : null,
      timeText: b.timeText || null,
      link: b.link || null,
      image: b.image || null,
      published: b.published !== false,
      order: Number(b.order) || 0,
    },
  });
  return NextResponse.json(event);
}
