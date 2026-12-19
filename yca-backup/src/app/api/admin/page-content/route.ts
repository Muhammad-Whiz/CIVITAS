import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';

export const dynamic = 'force-dynamic';

const clean = (v: unknown, max = 8000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(req: NextRequest) {
  if (!requireRole(req, ['admin'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const b = await req.json();
  const page = clean(b.page, 60);
  const section = clean(b.section, 60);
  const field = clean(b.field, 60);
  const value = typeof b.value === 'string' ? b.value : '';
  if (!page || !section || !field) {
    return NextResponse.json({ error: 'page, section and field are required.' }, { status: 400 });
  }
  const row = await db.pageContent.upsert({
    where: { page_section_field: { page, section, field } },
    update: { value },
    create: { page, section, field, value },
  });
  return NextResponse.json(row);
}

export async function DELETE(req: NextRequest) {
  if (!requireRole(req, ['admin'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  await db.pageContent.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
