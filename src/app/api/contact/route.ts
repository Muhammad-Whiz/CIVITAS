import { NextResponse } from "next/server";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { z } from "zod";
import { d1Exec, genId, toBool } from "@/lib/d1";

const contactSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(200),
  phone: z.string().min(7).max(30),
  message: z.string().min(10).max(4000),
});

export async function POST(req: Request) {
  const ip = clientIp(req);
  const rl = await rateLimit(`contact:${ip}`, { limit: 10, windowSec: 3600, blockSec: 1800 });
  if (!rl.allowed) {
    return NextResponse.json({ error: `Too many submissions. Try again in ${Math.ceil(rl.retryAfterSec / 60)} minute(s).` }, { status: 429 });
  }
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", issues: parsed.error.flatten() }, { status: 400 });
    }
    const id = genId("contact-");
    await d1Exec(
      "INSERT INTO ContactMessage (id, name, email, phone, message, isRead, createdAt) VALUES (?,?,?,?,?,?,datetime('now'))",
      id,
      parsed.data.name,
      parsed.data.email,
      parsed.data.phone,
      parsed.data.message,
      toBool(false)
    );
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    console.error("[contact] failed:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
