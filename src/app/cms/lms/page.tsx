import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { EmptyState } from "@/components/cms/cms-ui-bits";
import { FadeIn } from "@/components/cms/cms-motion";
import {
  CmsModuleCreateButton,
  CmsModuleRowActions,
  type CrudField,
} from "@/components/cms/cms-module-crud";

export const metadata: Metadata = { title: "LMS & Learning" };
export const dynamic = "force-dynamic";

const ENDPOINT = "/api/admin/lms";

const FIELDS: CrudField[] = [
  { name: "courseCode", label: "Course Code", type: "text", required: true, placeholder: "e.g. ANAT-101" },
  { name: "courseTitle", label: "Course Title", type: "text", required: true, placeholder: "e.g. Human Anatomy" },
  {
    name: "programSlug",
    label: "Program",
    type: "select",
    options: [
      { label: "BS Nursing", value: "bs-nursing" },
      { label: "Post RN BSN", value: "post-rn-bsn" },
      { label: "CNA", value: "cna" },
      { label: "LHV", value: "lhv" },
      { label: "BS Radiology", value: "bs-radiology" },
      { label: "BS Anesthesia", value: "bs-anesthesia" },
      { label: "BS Surgical", value: "bs-surgical" },
      { label: "B-Pharmacy", value: "b-pharmacy" },
    ],
  },
  { name: "semester", label: "Semester", type: "number", placeholder: "1-8" },
  { name: "weekCount", label: "Week Count", type: "number", required: true, placeholder: "16" },
  { name: "instructor", label: "Instructor", type: "text", placeholder: "Dr. Khan" },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Draft", value: "draft" },
      { label: "Approved", value: "approved" },
      { label: "Published", value: "published" },
    ],
  },
  { name: "outlineJson", label: "Outline JSON", type: "textarea", placeholder: "[]" },
];

type SyllabusRow = {
  id: string;
  courseCode: string;
  courseTitle: string;
  programSlug: string | null;
  semester: number | null;
  weekCount: number;
  outlineJson: string;
  instructor: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export default async function CmsLmsPage() {
  const rows = await d1Query<SyllabusRow>(
    `SELECT * FROM Syllabus ORDER BY datetime(createdAt) DESC LIMIT 100`,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Module 3 · LMS"
        title="Learning Management System"
        description={`${rows.length} syllabus record${rows.length === 1 ? "" : "s"} · curriculum planning per course / programme / semester`}
        actions={<CmsModuleCreateButton endpoint={ENDPOINT} fields={FIELDS} entityName="Syllabus" label="New Syllabus" />}
      />

      <FadeIn>
        {rows.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="size-5" />}
            title="No syllabus records yet"
            description="Define course syllabi with 16-week teaching outlines, readings and weekly milestones."
            action={null}
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#232323] bg-[#0F0F0F]">
            <div className="max-h-[70vh] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-[#181818] text-left">
                  <tr className="border-b border-[#232323] text-[#9A958C]">
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Course</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Programme / Sem</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Instructor</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Weeks</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Created</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-b border-[#1A1A1A] transition-colors hover:bg-[#181818]">
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#F8F6F0]">{r.courseTitle}</div>
                        <div className="font-mono text-xs text-[#6E6A63]">{r.courseCode}</div>
                      </td>
                      <td className="px-4 py-3 text-[#9A958C]">
                        <div className="text-xs">{r.programSlug ?? "-"}</div>
                        <div className="text-xs text-[#6E6A63]">Sem {r.semester ?? "-"}</div>
                      </td>
                      <td className="px-4 py-3 text-[#9A958C]">{r.instructor ?? "-"}</td>
                      <td className="px-4 py-3 tabular-nums text-[#9A958C]">{r.weekCount}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                          r.status === "published"
                            ? "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]"
                            : r.status === "approved"
                              ? "border-[#B8941F]/40 bg-[#B8941F]/10 text-[#E8D9A8]"
                              : "border-[#3D7AA8]/40 bg-[#3D7AA8]/10 text-[#7FB0D8]"
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums text-xs text-[#6E6A63]">
                        {r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <CmsModuleRowActions
                          endpoint={ENDPOINT}
                          id={r.id}
                          fields={FIELDS}
                          row={r as unknown as Record<string, string | number | boolean | null | undefined>}
                          entityName="Syllabus"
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
