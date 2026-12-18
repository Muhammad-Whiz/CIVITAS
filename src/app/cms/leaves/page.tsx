import type { Metadata } from "next";
import { CalendarDays } from "lucide-react";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { EmptyState } from "@/components/cms/cms-ui-bits";
import { FadeIn } from "@/components/cms/cms-motion";
import {
  CmsModuleCreateButton,
  CmsModuleRowActions,
  type CrudField,
} from "@/components/cms/cms-module-crud";

export const metadata: Metadata = { title: "Leaves" };
export const dynamic = "force-dynamic";

const ENDPOINT = "/api/admin/leaves";

const FIELDS: CrudField[] = [
  { name: "applicantName", label: "Applicant Name", type: "text", required: true, placeholder: "Dr. Khan" },
  {
    name: "applicantType",
    label: "Applicant Type",
    type: "select",
    options: [
      { label: "Staff", value: "staff" },
      { label: "Student", value: "student" },
    ],
  },
  { name: "applicantId", label: "Applicant ID", type: "text", placeholder: "Staff / Student ID" },
  {
    name: "leaveType",
    label: "Leave Type",
    type: "select",
    options: [
      { label: "Casual", value: "casual" },
      { label: "Sick", value: "sick" },
      { label: "Earned", value: "earned" },
      { label: "Maternity", value: "maternity" },
      { label: "Unpaid", value: "unpaid" },
    ],
  },
  { name: "startDate", label: "Start Date", type: "date", required: true },
  { name: "endDate", label: "End Date", type: "date", required: true },
  { name: "reason", label: "Reason", type: "textarea", required: true, placeholder: "Brief reason…" },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Pending", value: "pending" },
      { label: "Approved", value: "approved" },
      { label: "Rejected", value: "rejected" },
    ],
  },
  { name: "reviewedBy", label: "Reviewed By", type: "text", placeholder: "Reviewer name" },
];

type LeaveRow = {
  id: string;
  applicantName: string;
  applicantType: string;
  applicantId: string | null;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
};

function fmtDate(v: string | null): string {
  if (!v) return "-";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", day: "2-digit", month: "short", year: "numeric" }).format(d);
}

export default async function CmsLeavesPage() {
  const rows = await d1Query<LeaveRow>(
    `SELECT * FROM LeaveApplication ORDER BY datetime(createdAt) DESC LIMIT 100`,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Module 4 · Attendance & Leaves"
        title="Leave Applications"
        description={`${rows.length} application${rows.length === 1 ? "" : "s"} · staff / student leave requests with approval workflow`}
        actions={<CmsModuleCreateButton endpoint={ENDPOINT} fields={FIELDS} entityName="Leave" label="New Leave" />}
      />

      <FadeIn>
        {rows.length === 0 ? (
          <EmptyState
            icon={<CalendarDays className="size-5" />}
            title="No leave applications yet"
            description="Submit leave applications for staff or students. Approve / reject with reviewer stamp."
            action={null}
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#232323] bg-[#0F0F0F]">
            <div className="max-h-[70vh] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-[#181818] text-left">
                  <tr className="border-b border-[#232323] text-[#9A958C]">
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Applicant</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Type</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Period</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Reason</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Reviewed By</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-b border-[#1A1A1A] transition-colors hover:bg-[#181818]">
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#F8F6F0]">{r.applicantName}</div>
                        <div className="text-xs text-[#6E6A63]">{r.applicantType}{r.applicantId ? ` · ${r.applicantId}` : ""}</div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[10px] uppercase tracking-wider text-[#9A958C]">{r.leaveType}</td>
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums text-xs text-[#9A958C]">
                        {fmtDate(r.startDate)} → {fmtDate(r.endDate)}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#9A958C] max-w-[280px] line-clamp-2">{r.reason}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                          r.status === "approved"
                            ? "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]"
                            : r.status === "rejected"
                              ? "border-[#B33030]/40 bg-[#B33030]/10 text-[#E08080]"
                              : "border-[#B8941F]/40 bg-[#B8941F]/10 text-[#E8D9A8]"
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#9A958C]">{r.reviewedBy ?? "-"}</td>
                      <td className="px-4 py-3 text-right">
                        <CmsModuleRowActions
                          endpoint={ENDPOINT}
                          id={r.id}
                          fields={FIELDS}
                          row={r as unknown as Record<string, string | number | boolean | null | undefined>}
                          entityName="Leave"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </FadeIn>
    </div>
  );
}
