import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireRole } from '@/lib/guard';
import { hashPassword } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const ROLES = ['admin', 'hr', 'member'];

export async function GET(req: NextRequest) {
  if (!requireRole(req, ['admin'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const users = await db.user.findMany({
    orderBy: { createdAt: 'asc' },
    select: { id: true, name: true, email: true, role: true, title: true, active: true, createdAt: true },
  });
  return NextResponse.json(users);
}

export async function POST(req: NextRequest) {
  if (!requireRole(req, ['admin'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const b = await req.json();
  const email = (b.email || '').trim().toLowerCase();
  const name = (b.name || '').trim();
  const password = b.password || '';
  const role = ROLES.includes(b.role) ? b.role : 'member';
  if (!email || !name || password.length < 8) {
    return NextResponse.json({ error: 'Name, email and a password of at least 8 characters are required.' }, { status: 400 });
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }
  const exists = await db.user.findUnique({ where: { email } });
  if (exists) return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
  const user = await db.user.create({
    data: {
      email,
      name,
      role,
      passwordHash: hashPassword(password),
      title: (b.title || '').trim() || null,
    },
  });
  return NextResponse.json({ id: user.id, email: user.email, name: user.name, role: user.role });
}

export async function PATCH(req: NextRequest) {
  if (!requireRole(req, ['admin'])) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { id, password, role, active, name, title } = await req.json();
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  const data: Record<string, unknown> = {};
  if (password) {
    if (String(password).length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });
    }
    data['passwordHash'] = hashPassword(String(password));
  }
  if (role && ROLES.includes(role)) data['role'] = role;
  if ('active' in b) data['active'] = !!b.active;
  if (name) data['name'] = name;
  if (title !== undefined) data['title'] = title === '' ? null : title;
  const user = await db.user.update({ where: { id }, data });
  return NextResponse.json({ id: user.id, email: user.email, name: user.name, role: user.role, active: user.active });
}

export async function DELETE(req: NextRequest) {
  const me = requireRole(req, ['admin']);
  if (!me) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  if (id === me.sub) return NextResponse.json({ error: 'You cannot delete your own account.' }, { status: 400 });
  await db.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
