import { NextResponse } from "next/server";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { z } from "zod";
import { d1Exec, genId } from "@/lib/d1";

const schema = z.object({
  email: z.string().email().max(200),
});

export async function POST(req: Request) {
  const ip = clientIp(req);
  const rl = await rateLimit(`newsletter:${ip}`, { limit: 5, windowSec: 3600, blockSec: 7200 });
  if (!rl.allowed) {
    return NextResponse.json({ error: `Too many submissions. Try again in ${Math.ceil(rl.retryAfterSec / 60)} minute(s).` }, { status: 429 });
  }
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }
    const email = parsed.data.email.toLowerCase();
    const id = genId("news-");
    await d1Exec(
      "INSERT INTO NewsletterSubscriber (id, email, createdAt) VALUES (?,?,datetime('now')) ON CONFLICT(email) DO NOTHING",
      id,
      email
    );
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("[newsletter] failed:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
