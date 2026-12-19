import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const img = await db.cmsImage.findUnique({ where: { id } });
  if (!img) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (img.data) {
    const buf = Buffer.from(img.data, 'base64');
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        'Content-Type': img.mimeType || 'image/jpeg',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  }
  if (img.path) return NextResponse.redirect(new URL(img.path, _req.url));
  return NextResponse.json({ error: 'Not found' }, { status: 404 });
}
