import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const items = await db.pageContent.findMany({ orderBy: [{ page: 'asc' }, { section: 'asc' }, { field: 'asc' }] });
  const grouped: Record<string, Record<string, Record<string, string>>> = {};
  for (const r of items) {
    grouped[r.page] = grouped[r.page] || {};
    grouped[r.page][r.section] = grouped[r.page][r.section] || {};
    grouped[r.page][r.section][r.field] = r.value;
  }
  return NextResponse.json({ items, grouped });
}
