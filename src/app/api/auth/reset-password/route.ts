import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec } from "@/lib/d1";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const schema = z.object({
  token: z.string().min(10).max(200),
  newPassword: z.string().min(6).max(128),
});

export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  const rl = await rateLimit(`reset-verify:${ip}`, { limit: 5, windowSec: 600, blockSec: 1800 });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many attempts. Try again in ${Math.ceil(rl.retryAfterSec / 60)} minutes.` },
      { status: 429 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request. Please request a new reset link." }, { status: 400 });
  }

  const { token, newPassword } = parsed.data;

  // Look up user by reset token
  const user = await d1QuerySingle<{
    id: string;
    email: string;
    name: string;
    role: string;
    passwordHash: string;
    resetTokenExpires: string;
  }>("SELECT id, email, name, role, passwordHash, resetTokenExpires FROM User WHERE resetToken = ? AND isActive = 1", token);

  if (!user) {
    return NextResponse.json({ error: "Invalid or expired reset token. Please request a new one." }, { status: 400 });
  }

  // Check token expiry
  const expires = user.resetTokenExpires ? new Date(user.resetTokenExpires) : null;
  if (!expires || expires.getTime() < Date.now()) {
    return NextResponse.json({ error: "This reset link has expired. Please request a new one." }, { status: 400 });
  }

  // Prevent reusing the same password
  const samePassword = await verifyPassword(newPassword, user.passwordHash);
  if (samePassword) {
    return NextResponse.json({ error: "Please choose a different password from your current one." }, { status: 400 });
  }

  // Hash the new password
  const newHash = await hashPassword(newPassword);

  // Update password, clear reset token, increment tokenVersion (invalidates all old sessions)
  await d1Exec(
    "UPDATE User SET passwordHash = ?, resetToken = NULL, resetTokenExpires = NULL, tokenVersion = tokenVersion + 1 WHERE id = ?",
    newHash,
    user.id,
  );

  await audit({
    actorEmail: user.email,
    actorRole: user.role,
    action: "PASSWORD_CHANGE",
    entity: "User",
    entityId: user.id,
    ip,
  });

  return NextResponse.json({
    ok: true,
    message: "Password changed successfully. All previous sessions have been logged out. Please sign in with your new password.",
  });
}
