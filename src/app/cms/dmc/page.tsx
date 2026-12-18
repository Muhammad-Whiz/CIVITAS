import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { DmcGenerator } from "@/components/cms/dmc-generator";

export const metadata: Metadata = { title: "DMC Generation" };
export const dynamic = "force-dynamic";

export default async function CmsDmcPage() {
  const students = await d1Query<{
    id: string;
    name: string;
    rollNo: string;
    programName: string;
    semester: number;
    guardianName: string | null;
  }>(
    `SELECT s.id, u.name, s.rollNo, s.programName, s.semester, s.guardianName
     FROM Student s LEFT JOIN User u ON u.id = s.userId
     ORDER BY u.name ASC LIMIT 200`,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Module 1 · AI & Examination"
        title="Detailed Marks Certificate"
        description="Generate branded DMC PDFs from Student records or direct entry. Subject marks are auto-graded; aggregate % and PASS/FAIL status are computed and rendered on the certificate."
        actions={null}
      />
      <DmcGenerator students={students} />
      <div className="flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/[0.04] p-3 text-xs text-[#9A958C]">
        <FileText className="size-3.5 shrink-0 text-[#B8941F]" />
        <p>
          Generated using the <span className="font-mono text-[#E8D9A8]">pdf-lib</span> library following the pdf skill's
          Report production line: header band, student particulars, subject-wise marks table, aggregate total band,
          GPA summary, and a dual signature block (Controller of Examinations + Director Academics).
        </p>
      </div>
    </div>
  );
}
