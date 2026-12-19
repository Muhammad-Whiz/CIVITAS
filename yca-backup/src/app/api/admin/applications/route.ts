import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!requireRole(req, ['admin', 'hr'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const type = req.nextUrl.searchParams.get('type');
  const apps = await db.application.findMany({
    where: type && type !== 'all' ? { type } : undefined,
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json(apps);
}

export async function PATCH(req: NextRequest) {
  if (!requireRole(req, ['admin', 'hr'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id, status } = await req.json();
  if (!id || !['pending', 'approved', 'rejected'].includes(status)) {
    return NextResponse.json({ error: 'id and valid status required' }, { status: 400 });
  }
  const app = await db.application.update({ where: { id }, data: { status } });
  return NextResponse.json(app);
}

export async function DELETE(req: NextRequest) {
  if (!requireRole(req, ['admin', 'hr'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  await db.application.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
