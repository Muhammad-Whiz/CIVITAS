import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif'];

export async function POST(req: NextRequest) {
  if (!requireRole(req, ['admin'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  try {
    const form = await req.formData();
    const file = form.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
    }
    if (!ALLOWED.includes(file.type)) {
      return NextResponse.json({ error: `Unsupported type: ${file.type}. Use JPG, PNG, WebP, GIF or SVG.` }, { status: 415 });
    }
    const buf = Buffer.from(await file.arrayBuffer());
    if (buf.length > MAX_BYTES) {
      return NextResponse.json({ error: 'Image must be 8 MB or smaller.' }, { status: 413 });
    }
    const safeName = (file.name || 'upload').replace(/[^a-zA-Z0-9._-]+/g, '-').slice(-80);
    const mimeType = file.type;
    const ext = mimeType === 'image/svg+xml' ? '.svg' : mimeType === 'image/png' ? '.png' : mimeType === 'image/webp' ? '.webp' : mimeType === 'image/gif' ? '.gif' : mimeType === 'image/avif' ? '.avif' : '.jpg';
    // Persist bytes into the DB (data) so uploads survive serverless deploys,
    // and also write a static copy for local serving (path).
    const row = await db.cmsImage.create({
      data: {
        filename: safeName,
        mimeType,
        size: buf.length,
        data: buf.toString('base64'),
      },
    });
    try {
      const { writeFile } = await import('node:fs/promises');
      const path = `/images/${row.id}${ext}`;
      await writeFile(`public${path}`, buf);
      await db.cmsImage.update({ where: { id: row.id }, data: { path } });
      return NextResponse.json({ ...row, path });
    } catch {
      return NextResponse.json({ ...row, path: `/api/images/${row.id}/raw` });
    }
  } catch (e) {
    return NextResponse.json({ error: 'Upload failed. Please try again.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!requireRole(req, ['admin'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  await db.cmsImage.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
