import { NextRequest, NextResponse } from "next/server";
import { d1Query, fromBool } from "@/lib/d1";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";

type RecognitionRow = {
  id: string;
  name: string;
  shortName: string;
  category: string;
  relationshipType: string;
  description: string;
  detail: string | null;
  websiteUrl: string | null;
  logoUrl: string | null;
  verifiedAt: string | null;
  sortOrder: number;
  isPublished: number;
  createdAt: string;
  updatedAt: string;
};

function mapRow(r: RecognitionRow) {
  return { ...r, isPublished: fromBool(r.isPublished) };
}

export async function GET(_req: NextRequest) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const rows = await d1Query<RecognitionRow>(
    `SELECT * FROM Recognition WHERE isPublished = 1 ORDER BY sortOrder, category`
  );
  return NextResponse.json({ recognitions: rows.map(mapRow) });
}
