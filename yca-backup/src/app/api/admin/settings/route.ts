import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!requireRole(req, ['admin'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const rows = await db.siteSetting.findMany();
  return NextResponse.json(rows);
}

export async function PUT(req: NextRequest) {
  if (!requireRole(req, ['admin'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { key, value } = await req.json();
  if (!key || typeof value !== 'string') {
    return NextResponse.json({ error: 'key and value are required.' }, { status: 400 });
  }
  const row = await db.siteSetting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
  return NextResponse.json(row);
}
