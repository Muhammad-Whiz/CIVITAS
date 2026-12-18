import type { Metadata } from "next";
import { d1Query, d1QuerySingle, fromBool } from "@/lib/d1";
import { getAuthUser } from "@/lib/auth";
import { CampaignEditor, type Campaign } from "@/app/admin/campaign/campaign-editor";
import { AdminDate, CampaignStatusChip } from "@/components/admin/ui-bits";

export const metadata: Metadata = { title: "Admissions Campaign" };
export const dynamic = "force-dynamic";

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

function toCampaign(row: CampaignRow | null): Campaign | null {
  if (!row) return null;
  return {
    id: row.id,
    intakeName: row.intakeName,
    year: row.year,
    label: row.label,
    opensAt: row.opensAt,
    deadline: row.deadline,
    classesStart: row.classesStart,
    status: row.status,
    announcementLine: row.announcementLine,
    ctaLabel: row.ctaLabel,
    ctaHref: row.ctaHref,
    programsNote: row.programsNote,
    isActive: fromBool(row.isActive),
  };
}

export default async function CampaignPage() {
  const user = await getAuthUser();

  const [activeRow, historyRows] = await Promise.all([
    d1QuerySingle<CampaignRow>(
      `SELECT * FROM AdmissionCampaign WHERE isActive = 1 LIMIT 1`,
    ),
    d1Query<CampaignRow>(
      `SELECT * FROM AdmissionCampaign WHERE isActive = 0 ORDER BY updatedAt DESC LIMIT 6`,
    ),
  ]);

  const active = toCampaign(activeRow);
  const history = historyRows; // history cards only read scalar fields

  const canManage = user?.role === "SUPER_ADMIN" || user?.role === "ADMISSIONS_ADMIN";

  return (
    <div className="space-y-6">
      <CampaignEditor campaign={active} canManage={canManage} />

      {history.length > 0 ? (
        <section aria-label="Past campaigns">
          <p className="font-mono-label text-muted-foreground">Past campaigns</p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {history.map((c) => (
              <li key={c.id} className="rounded-2xl border bg-card p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-sm font-semibold">{c.label}</p>
                  <CampaignStatusChip status={c.status} />
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {c.announcementLine}
                </p>
                <p className="mt-2 text-[11px] text-muted-foreground">
                  Deadline <AdminDate date={c.deadline} /> · updated <AdminDate date={c.updatedAt} />
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
