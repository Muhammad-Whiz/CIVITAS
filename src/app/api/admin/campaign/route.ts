import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { d1QuerySingle, d1Exec, fromBool, toBool } from "@/lib/d1";
import { requireRole } from "@/lib/auth";
import { clientIp } from "@/lib/rate-limit";
import { audit } from "@/lib/audit";

const campaignSchema = z.object({
  id: z.string().min(1),
  intakeName: z.enum(["Spring", "Fall"]),
  year: z.coerce.number().int().min(2024).max(2040),
  opensAt: z.string().min(4).max(40).nullable(),
  deadline: z.string().min(4).max(40).nullable(),
  classesStart: z.string().min(4).max(40).nullable(),
  status: z.enum(["UPCOMING", "OPEN", "CLOSED"]),
  announcementLine: z.string().min(4).max(240),
  ctaLabel: z.string().min(1).max(40),
  ctaHref: z.string().min(1).max(200),
  programsNote: z.string().max(200).nullable(),
  isActive: z.boolean(),
});

type CampaignRow = {
  id: string;
  intakeName: string;
  year: number;
  label: string;
  opensAt: string | null;
  deadline: string | null;
  classesStart: string | null;
  status: string;
  announcementLine: string;
  ctaLabel: string;
  ctaHref: string;
  programsNote: string | null;
  isActive: number;
  createdAt: string;
  updatedAt: string;
};

function mapRow(r: CampaignRow) {
  return { ...r, isActive: fromBool(r.isActive) };
}

function parseDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export async function PATCH(req: NextRequest) {
  const guard = await requireRole(["SUPER_ADMIN", "ADMISSIONS_ADMIN"]);
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  const body = await req.json().catch(() => null);
  const parsed = campaignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid campaign data.", issues: z.flattenError(parsed.error) },
      { status: 400 }
    );
  }
  const data = parsed.data;

  const existing = await d1QuerySingle<CampaignRow>(
    `SELECT * FROM AdmissionCampaign WHERE id = ?`,
    data.id
  );
  if (!existing) {
    return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
  }

  const now = new Date().toISOString();
  const label = `${data.intakeName} ${data.year}`;

  // Only one active campaign at a time - switching the flag deactivates the rest
  if (data.isActive) {
    await d1Exec(
      `UPDATE AdmissionCampaign SET isActive = 0, updatedAt = ? WHERE isActive = 1 AND id != ?`,
      now,
      data.id
    );
  }

  await d1Exec(
    `UPDATE AdmissionCampaign SET intakeName = ?, year = ?, label = ?, opensAt = ?, deadline = ?, classesStart = ?, status = ?, announcementLine = ?, ctaLabel = ?, ctaHref = ?, programsNote = ?, isActive = ?, updatedAt = ? WHERE id = ?`,
    data.intakeName,
    data.year,
    label,
    parseDate(data.opensAt),
    parseDate(data.deadline),
    parseDate(data.classesStart),
    data.status,
    data.announcementLine,
    data.ctaLabel,
    data.ctaHref,
    data.programsNote || null,
    toBool(data.isActive),
    now,
    data.id
  );

  const updated = await d1QuerySingle<CampaignRow>(
    `SELECT * FROM AdmissionCampaign WHERE id = ?`,
    data.id
  );
  const updatedMapped = updated ? mapRow(updated) : null;

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "UPDATE",
    entity: "AdmissionCampaign",
    entityId: updatedMapped?.label,
    before: {
      label: existing.label,
      status: existing.status,
      opensAt: existing.opensAt,
      deadline: existing.deadline,
      announcementLine: existing.announcementLine,
      ctaLabel: existing.ctaLabel,
      ctaHref: existing.ctaHref,
      isActive: fromBool(existing.isActive),
    },
    after: {
      label: updatedMapped?.label,
      status: updatedMapped?.status,
      opensAt: updatedMapped?.opensAt,
      deadline: updatedMapped?.deadline,
      announcementLine: updatedMapped?.announcementLine,
      ctaLabel: updatedMapped?.ctaLabel,
      ctaHref: updatedMapped?.ctaHref,
      isActive: updatedMapped?.isActive,
    },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  return NextResponse.json({ campaign: updatedMapped });
}
