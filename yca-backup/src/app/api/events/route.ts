import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const events = await db.event.findMany({
    where: { published: true },
    orderBy: [{ date: 'asc' }, { order: 'asc' }],
  });
  return NextResponse.json(events);
}
