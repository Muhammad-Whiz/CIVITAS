import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';

export const dynamic = 'force-dynamic';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!requireRole(req, ['admin'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  const b = await req.json();
  const data: Record<string, unknown> = {};
  for (const k of ['title', 'excerpt', 'content', 'image', 'videoUrl', 'gallery', 'author', 'tags'] as const) {
    if (k in b) data[k] = b[k] === '' ? null : b[k];
  }
  if ('slug' in b && b.slug) data['slug'] = b.slug;
  if ('published' in b) data['published'] = !!b.published;
  try {
    const post = await db.blogPost.update({ where: { id }, data });
    return NextResponse.json(post);
  } catch {
    return NextResponse.json({ error: 'Update failed (slug must be unique).' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!requireRole(req, ['admin'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id } = await params;
  await db.blogPost.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
