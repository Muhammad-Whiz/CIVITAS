import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';

export const dynamic = 'force-dynamic';

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90) ||
  `post-${Date.now()}`;

export async function GET(req: NextRequest) {
  if (!requireRole(req, ['admin'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const posts = await db.blogPost.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json(posts);
}

export async function POST(req: NextRequest) {
  if (!requireRole(req, ['admin'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const b = await req.json();
  const title = (b.title || '').trim();
  if (!title) return NextResponse.json({ error: 'Title is required.' }, { status: 400 });
  const slug = (b.slug || '').trim() || slugify(title);
  const exists = await db.blogPost.findUnique({ where: { slug } });
  if (exists) return NextResponse.json({ error: 'A post with this slug already exists.' }, { status: 409 });
  const post = await db.blogPost.create({
    data: {
      title,
      slug,
      excerpt: (b.excerpt || '').trim() || title,
      content: b.content || '',
      image: b.image || null,
      videoUrl: b.videoUrl || null,
      gallery: b.gallery || null,
      published: b.published !== false,
      author: (b.author || 'One Nation Pakistan').trim(),
      tags: b.tags || null,
    },
  });
  return NextResponse.json(post);
}
