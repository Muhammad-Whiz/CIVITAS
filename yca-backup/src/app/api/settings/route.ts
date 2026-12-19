import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const row = await db.siteSetting.findUnique({ where: { key: 'event_popup' } });
  const fallback = {
    enabled: false,
    badge: '',
    title: '',
    description: '',
    image: '',
    attendeeUrl: '',
    attendeeLabel: 'Register as Attendee',
    volunteerUrl: '',
    volunteerLabel: 'Register as Volunteer',
    autoDismissSeconds: 12,
  };
  if (!row) return NextResponse.json(fallback);
  try {
    return NextResponse.json({ ...fallback, ...JSON.parse(row.value) });
  } catch {
    return NextResponse.json(fallback);
  }
}
