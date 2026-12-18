import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1Query, fromBool } from "@/lib/d1";
import { requireRole } from "@/lib/auth";

const INQUIRY_ROLES = ["SUPER_ADMIN", "ADMISSIONS_ADMIN", "ACADEMIC_ADMIN"] as const;

const listSchema = z.object({
  status: z.enum(["NEW", "READ", "RESPONDED", "CLOSED"]).optional(),
  priority: z.enum(["Low", "Normal", "High", "Urgent"]).optional(),
  category: z.string().optional(),
  q: z.string().optional(),
});

type InquiryRow = {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  category: string;
  priority: string;
  status: string;
  assignedTo: string | null;
  response: string | null;
  isRead: number;
  createdAt: string;
  updatedAt: string;
};

function mapRow(r: InquiryRow) {
  return { ...r, isRead: fromBool(r.isRead) };
}

export async function GET(req: NextRequest) {
  const guard = await requireRole([...INQUIRY_ROLES]);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const url = new URL(req.url);
  const parsed = listSchema.safeParse({
    status: url.searchParams.get("status") ?? undefined,
    priority: url.searchParams.get("priority") ?? undefined,
    category: url.searchParams.get("category") ?? undefined,
    q: url.searchParams.get("q") ?? undefined,
  });

  const where: string[] = [];
  const params: unknown[] = [];
  if (parsed.success) {
    if (parsed.data.status) {
      where.push("status = ?");
      params.push(parsed.data.status);
    }
    if (parsed.data.priority) {
      where.push("priority = ?");
      params.push(parsed.data.priority);
    }
    if (parsed.data.category && parsed.data.category !== "all") {
      where.push("category = ?");
      params.push(parsed.data.category);
    }
    if (parsed.data.q) {
      const q = parsed.data.q;
      where.push(
        "(subject LIKE ? COLLATE NOCASE OR name LIKE ? COLLATE NOCASE OR email LIKE ? COLLATE NOCASE OR message LIKE ? COLLATE NOCASE)"
      );
      params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
    }
  }

  const whereSql = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
  const rows = await d1Query<InquiryRow>(
    `SELECT * FROM ContactInquiry ${whereSql} ORDER BY status ASC, datetime(createdAt) DESC LIMIT 200`,
    ...params
  );

  return NextResponse.json({ inquiries: rows.map(mapRow) });
}
