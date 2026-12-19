import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';

export const dynamic = 'force-dynamic';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!requireRole(req, ['admin', 'hr'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const b = await req.json();
  const data: Record<string, unknown> = {};
  for (const k of ['title', 'description', 'venue', 'timeText', 'link', 'image'] as const) {
    if (k in b) data[k] = b[k] === '' ? null : b[k];
  }
  if ('date' in b) data['date'] = b.date ? new Date(b.date) : null;
  if ('published' in b) data['published'] = !!b.published;
  if ('order' in b) data['order'] = Number(b.order) || 0;
  const event = await db.event.update({ where: { id }, data });
  return NextResponse.json(event);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!requireRole(req, ['admin', 'hr'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  await db.event.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
