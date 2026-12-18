import { NextResponse } from "next/server";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { z } from "zod";
import { d1QuerySingle, d1Exec, genId } from "@/lib/d1";

const applySchema = z.object({
  fullName: z.string().min(3).max(120),
  email: z.string().email().max(200),
  phone: z.string().min(10).max(30),
  cnic: z.string().min(10).max(15),
  gender: z.enum(["male", "female"]),
  program: z.string().min(2).max(120),
  lastQualification: z.string().min(2).max(120),
  obtainedMarks: z.string().min(1).max(10),
  totalMarks: z.string().min(1).max(10),
  city: z.string().min(2).max(80),
  message: z.string().max(2000).optional(),
});

function makeReferenceId() {
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `PH-${year}-${rand}`;
}

export async function POST(req: Request) {
  const ip = clientIp(req);
  const rl = await rateLimit(`apply:${ip}`, { limit: 5, windowSec: 3600, blockSec: 7200 });
  if (!rl.allowed) {
    return NextResponse.json({ error: `Too many submissions. Try again in ${Math.ceil(rl.retryAfterSec / 60)} minute(s).` }, { status: 429 });
  }
  try {
    const body = await req.json();
    const parsed = applySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input", issues: parsed.error.flatten() }, { status: 400 });
    }

    let referenceId = makeReferenceId();
    // Ensure uniqueness
    for (let i = 0; i < 5; i++) {
      const exists = await d1QuerySingle<{ id: string }>("SELECT id FROM Application WHERE referenceId = ?", referenceId);
      if (!exists) break;
      referenceId = makeReferenceId();
    }

    const id = genId("app-");
    const now = new Date().toISOString();
    const d = parsed.data;
    await d1Exec(
      "INSERT INTO Application (id, referenceId, fullName, email, phone, cnic, gender, program, lastQualification, obtainedMarks, totalMarks, city, message, status, adminNotes, campaignLabel, updatedAt, createdAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,NULL,NULL,?,?)",
      id,
      referenceId,
      d.fullName,
      d.email,
      d.phone,
      d.cnic,
      d.gender,
      d.program,
      d.lastQualification,
      d.obtainedMarks,
      d.totalMarks,
      d.city,
      d.message ?? null,
      "new",
      now,
      now
    );

    return NextResponse.json({ ok: true, referenceId }, { status: 201 });
  } catch (error) {
    console.error("[apply] failed:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
