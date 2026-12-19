import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const images = await db.cmsImage.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, filename: true, mimeType: true, size: true, path: true, createdAt: true },
  });
  return NextResponse.json(images);
}
