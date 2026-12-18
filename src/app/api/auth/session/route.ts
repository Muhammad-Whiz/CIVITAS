import { NextRequest, NextResponse } from "next/server";
import { getAuthUser, clearSessionCookie } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { clientIp } from "@/lib/rate-limit";
import { d1Exec } from "@/lib/d1";

export async function GET() {
  const user = await getAuthUser();
  if (!user) return NextResponse.json({ user: null }, { status: 401 });
  return NextResponse.json({
    user: { name: user.name, email: user.email, role: user.role, studentId: user.studentId, staffId: user.staffId },
  });
}

export async function DELETE(req: NextRequest) {
  const user = await getAuthUser();
  await clearSessionCookie();
  if (user) {
    // Increment tokenVersion to invalidate ALL existing JWTs for this user
    // This ensures even if the cookie isn't cleared (e.g. stolen JWT),
    // the old sessions can no longer authenticate.
    await d1Exec("UPDATE User SET tokenVersion = tokenVersion + 1 WHERE id = ?", user.sub);
    await audit({ actorEmail: user.email, actorRole: user.role, action: "LOGOUT", entity: "User", entityId: user.sub, ip: clientIp(req) });
  }
  return NextResponse.json({ ok: true });
}
