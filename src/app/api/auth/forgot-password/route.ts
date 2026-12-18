import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec, genId } from "@/lib/d1";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const schema = z.object({
  email: z.string().email().max(160),
});

export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  // Rate limit: 3 password reset requests per hour per IP
  const rl = await rateLimit(`reset:${ip}`, { limit: 3, windowSec: 3600, blockSec: 7200 });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Try again in ${Math.ceil(rl.retryAfterSec / 60)} minutes.` },
      { status: 429 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase().trim();

  // Look up user — but ALWAYS return the same generic response
  const user = await d1QuerySingle<{ id: string; name: string }>(
    "SELECT id, name FROM User WHERE email = ? AND isActive = 1",
    email,
  );

  if (user) {
    // Generate a secure random token
    const randomPart = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
    const token = `reset-${randomPart}`;
    const expires = new Date(Date.now() + 30 * 60 * 1000).toISOString(); // 30 min expiry

    // Store token in D1 (single-use, overwrites any previous token)
    await d1Exec(
      "UPDATE User SET resetToken = ?, resetTokenExpires = ? WHERE id = ?",
      token,
      expires,
      user.id,
    );

    await audit({
      actorEmail: email,
      actorRole: "ANONYMOUS",
      action: "UPDATE",
      entity: "User",
      entityId: user.id,
      ip,
    });

    // In production: send email with reset link
    // For now: log the token (remove in production with email service)
    console.log(`[password-reset] Token for ${email}: ${token}`);
  }

  // ALWAYS return the same generic response (no user enumeration)
  return NextResponse.json({
    ok: true,
    message: "If an account exists for that email, a password reset link has been sent. The link expires in 30 minutes.",
  });
}
