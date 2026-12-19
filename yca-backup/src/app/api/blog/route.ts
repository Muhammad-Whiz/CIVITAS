import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug');
  if (slug) {
    const post = await db.blogPost.findUnique({ where: { slug } });
    if (!post || (!post.published && !req.nextUrl.searchParams.get('preview'))) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return NextResponse.json(post);
  }
  const posts = await db.blogPost.findMany({ orderBy: { createdAt: 'desc' } });
  const wantAll = req.nextUrl.searchParams.get('all') === '1';
  return NextResponse.json(wantAll ? posts : posts.filter((p) => p.published));
}
