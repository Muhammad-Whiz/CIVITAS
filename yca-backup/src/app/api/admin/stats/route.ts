import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  if (!requireRole(req, ['admin'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const [posts, events, messages, unread, apps, pending, users, images] = await Promise.all([
    db.blogPost.count(),
    db.event.count(),
    db.message.count(),
    db.message.count({ where: { read: false } }),
    db.application.count(),
    db.application.count({ where: { status: 'pending' } }),
    db.user.count(),
    db.cmsImage.count(),
  ]);
  return NextResponse.json({ posts, events, messages, unread, apps, pending, users, images });
}
