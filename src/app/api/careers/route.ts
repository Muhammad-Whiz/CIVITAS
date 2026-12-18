import { NextResponse } from "next/server";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { z } from "zod";
import { d1Exec, genId, toBool } from "@/lib/d1";

const careerSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email().max(200),
  phone: z.string().min(7).max(30),
  subject: z.string().min(2).max(80),
  cnic: z.string().max(20).optional(),
  address: z.string().max(200).optional(),
  experience: z.string().max(4000).optional(),
  cvFileName: z.string().max(200).optional(),
});

export async function POST(req: Request) {
  const ip = clientIp(req);
  const rl = await rateLimit(`careers:${ip}`, { limit: 5, windowSec: 3600, blockSec: 7200 });
  if (!rl.allowed) {
    return NextResponse.json({ error: `Too many submissions. Try again in ${Math.ceil(rl.retryAfterSec / 60)} minute(s).` }, { status: 429 });
  }
  try {
    const body = await req.json();
    const parsed = careerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", issues: parsed.error.flatten() }, { status: 400 });
    }
    const id = genId("career-");
    const d = parsed.data;
    await d1Exec(
      "INSERT INTO CareerApplication (id, fullName, email, phone, subject, cnic, address, experience, cvFileName, isRead, createdAt) VALUES (?,?,?,?,?,?,?,?,?,?,datetime('now'))",
      id,
      d.fullName,
      d.email,
      d.phone,
      d.subject,
      d.cnic ?? null,
      d.address ?? null,
      d.experience ?? null,
      d.cvFileName ?? null,
      toBool(false)
    );
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (error) {
    console.error("[careers] failed:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
