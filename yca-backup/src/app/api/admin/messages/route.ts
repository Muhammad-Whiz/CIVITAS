import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!requireRole(req, ['admin', 'hr'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const messages = await db.message.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json(messages);
}

export async function PATCH(req: NextRequest) {
  if (!requireRole(req, ['admin', 'hr'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id, read } = await req.json();
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  const msg = await db.message.update({ where: { id }, data: { read: !!read } });
  return NextResponse.json(msg);
}

export async function DELETE(req: NextRequest) {
  if (!requireRole(req, ['admin', 'hr'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  await db.message.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
