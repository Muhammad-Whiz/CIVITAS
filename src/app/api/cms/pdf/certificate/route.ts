import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireRole, ADMIN_ROLES } from "@/lib/auth";
import { d1Exec, genId } from "@/lib/d1";
import { audit } from "@/lib/audit";
import { clientIp } from "@/lib/rate-limit";
import { generateCertificatePdf, type CertificateData } from "@/lib/cms-pdf";

/**
 * POST /api/cms/pdf/certificate
 *
 * Generates a certificate PDF (completion / merit / attendance / achievement /
 * experience) for a named recipient. The route accepts the recipient name,
 * certificate type, title and optional description, then renders a
 * decorative bordered certificate and streams it back inline.
 *
 * A Certificate row is persisted with the audit trail and a unique reference
 * number.
 *
 * Route is RBAC-guarded: requires an admin role.
 */
const bodySchema = z.object({
  recipientName: z.string().min(2).max(160),
  recipientType: z.enum(["student", "staff"]).default("student"),
  certificateType: z.enum([
    "completion",
    "merit",
    "attendance",
    "achievement",
    "experience",
  ]),
  title: z.string().min(2).max(120),
  description: z.string().max(800).optional(),
  issueDate: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const guard = await requireRole(ADMIN_ROLES);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });

  const body = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 },
    );
  }

  const now = new Date();
  const refNo = `CERT-${now.getFullYear()}-${String(Math.floor(Math.random() * 90000) + 10000)}`;

  const data: CertificateData = {
    referenceNo: refNo,
    recipientName: parsed.data.recipientName,
    certificateType: parsed.data.certificateType,
    title: parsed.data.title,
    description: parsed.data.description,
    issuedBy: guard.user.email,
    issueDate: parsed.data.issueDate ?? now.toISOString(),
  };

  // Persist the Certificate row.
  const id = genId("cert-");
  await d1Exec(
    `INSERT INTO Certificate (id, recipientName, recipientType, certificateType, title, description, issueDate, issuedBy, referenceNo, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
    id,
    data.recipientName,
    parsed.data.recipientType,
    data.certificateType,
    data.title,
    data.description ?? null,
    data.issueDate,
    guard.user.email,
    refNo,
  );

  await audit({
    actorEmail: guard.user.email,
    actorRole: guard.user.role,
    action: "CREATE",
    entity: "Certificate",
    entityId: id,
    after: { recipientName: data.recipientName, type: data.certificateType, refNo },
    ip: clientIp(req),
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  const pdfBytes = await generateCertificatePdf(data);

  return new NextResponse(new Uint8Array(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="certificate-${refNo}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}
