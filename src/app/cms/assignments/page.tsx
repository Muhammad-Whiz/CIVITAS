import type { Metadata } from "next";
import { ClipboardList } from "lucide-react";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { EmptyState } from "@/components/cms/cms-ui-bits";
import { FadeIn } from "@/components/cms/cms-motion";
import {
  CmsModuleCreateButton,
  CmsModuleRowActions,
  type CrudField,
} from "@/components/cms/cms-module-crud";

export const metadata: Metadata = { title: "Assignments" };
export const dynamic = "force-dynamic";

const ENDPOINT = "/api/admin/assignments";

const FIELDS: CrudField[] = [
  { name: "title", label: "Title", type: "text", required: true, placeholder: "Anatomy Assignment 1" },
  { name: "courseCode", label: "Course Code", type: "text", placeholder: "ANAT-101" },
  { name: "description", label: "Description", type: "textarea", placeholder: "Brief assignment brief…" },
  { name: "dueDate", label: "Due Date", type: "datetime-local", required: true },
  { name: "totalMarks", label: "Total Marks", type: "number", placeholder: "100" },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Open", value: "open" },
      { label: "Closed", value: "closed" },
      { label: "Graded", value: "graded" },
    ],
  },
  { name: "createdBy", label: "Created By", type: "text", placeholder: "Dr. Khan" },
];

type AssignmentRow = {
  id: string;
  title: string;
  courseCode: string | null;
  description: string | null;
  dueDate: string;
  totalMarks: number;
  status: string;
  createdBy: string | null;
  createdAt: string;
};

export default async function CmsAssignmentsPage() {
  const rows = await d1Query<AssignmentRow>(
    `SELECT * FROM Assignment ORDER BY datetime(createdAt) DESC LIMIT 100`,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Module 6 · Academics"
        title="Assignments"
        description={`${rows.length} assignment record${rows.length === 1 ? "" : "s"} · per-course briefs with due date, marks and status`}
        actions={<CmsModuleCreateButton endpoint={ENDPOINT} fields={FIELDS} entityName="Assignment" label="New Assignment" />}
      />

      <FadeIn>
        {rows.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="size-5" />}
            title="No assignments yet"
            description="Create assignments with due dates, total marks and brief descriptions for each course."
            action={null}
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#232323] bg-[#0F0F0F]">
            <div className="max-h-[70vh] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-[#181818] text-left">
                  <tr className="border-b border-[#232323] text-[#9A958C]">
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Title</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Course</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Due Date</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Marks</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Created By</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-b border-[#1A1A1A] transition-colors hover:bg-[#181818]">
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#F8F6F0]">{r.title}</div>
                        {r.description ? (
                          <div className="text-xs text-[#6E6A63] line-clamp-1 max-w-[280px]">{r.description}</div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#9A958C]">{r.courseCode ?? "-"}</td>
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums text-xs text-[#9A958C]">
                        {r.dueDate ? new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(r.dueDate)) : "-"}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#9A958C]">{r.totalMarks}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                          r.status === "graded"
                            ? "border-[#B8941F]/40 bg-[#B8941F]/10 text-[#E8D9A8]"
                            : r.status === "closed"
                              ? "border-[#B33030]/40 bg-[#B33030]/10 text-[#E08080]"
                              : "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]"
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#9A958C]">{r.createdBy ?? "-"}</td>
                      <td className="px-4 py-3 text-right">
                        <CmsModuleRowActions
                          endpoint={ENDPOINT}
                          id={r.id}
                          fields={FIELDS}
                          row={r as unknown as Record<string, string | number | boolean | null | undefined>}
                          entityName="Assignment"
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
