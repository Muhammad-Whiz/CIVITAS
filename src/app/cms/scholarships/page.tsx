import type { Metadata } from "next";
import { Award } from "lucide-react";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { EmptyState } from "@/components/cms/cms-ui-bits";
import { FadeIn } from "@/components/cms/cms-motion";
import {
  CmsModuleCreateButton,
  CmsModuleRowActions,
  type CrudField,
} from "@/components/cms/cms-module-crud";

export const metadata: Metadata = { title: "Scholarships & Discounts" };
export const dynamic = "force-dynamic";

const ENDPOINT = "/api/admin/scholarships";

const FIELDS: CrudField[] = [
  { name: "name", label: "Scholarship Name", type: "text", required: true, placeholder: "Merit Scholarship" },
  { name: "description", label: "Description", type: "textarea", placeholder: "Brief description…" },
  {
    name: "type",
    label: "Type",
    type: "select",
    options: [
      { label: "Merit", value: "merit" },
      { label: "Need", value: "need" },
      { label: "Sports", value: "sports" },
      { label: "Minority", value: "minority" },
      { label: "Staff Child", value: "staff_child" },
    ],
  },
  { name: "amount", label: "Amount (PKR)", type: "number", placeholder: "50000", step: "0.01" },
  { name: "percentage", label: "Percentage (%)", type: "number", placeholder: "25", step: "0.01" },
  { name: "eligibility", label: "Eligibility", type: "textarea", placeholder: "Criteria…" },
];

type ScholarshipRow = {
  id: string;
  name: string;
  description: string | null;
  type: string;
  amount: number;
  percentage: number | null;
  eligibility: string | null;
  isActive: number;
  createdAt: string;
};

const pkrFmt = new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 });

export default async function CmsScholarshipsPage() {
  const rows = await d1Query<ScholarshipRow>(
    `SELECT * FROM Scholarship ORDER BY datetime(createdAt) DESC LIMIT 100`,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Module 4 · Attendance & Leaves"
        title="Scholarships & Discounts"
        description={`${rows.length} scheme${rows.length === 1 ? "" : "s"} · merit, need, sports, minority and staff-child awards`}
        actions={<CmsModuleCreateButton endpoint={ENDPOINT} fields={FIELDS} entityName="Scholarship" label="New Scholarship" />}
      />

      <FadeIn>
        {rows.length === 0 ? (
          <EmptyState
            icon={<Award className="size-5" />}
            title="No scholarships yet"
            description="Define scholarship schemes with amount / percentage, eligibility criteria and active toggle."
            action={null}
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#232323] bg-[#0F0F0F]">
            <div className="max-h-[70vh] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-[#181818] text-left">
                  <tr className="border-b border-[#232323] text-[#9A958C]">
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Name</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Type</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Amount</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Percentage</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Eligibility</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-b border-[#1A1A1A] transition-colors hover:bg-[#181818]">
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#F8F6F0]">{r.name}</div>
                        {r.description ? (
                          <div className="text-xs text-[#6E6A63] line-clamp-1 max-w-[280px]">{r.description}</div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#9A958C]">{r.type}</span>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#F8F6F0]">{pkrFmt.format(Math.round(r.amount))}</td>
                      <td className="px-4 py-3 tabular-nums text-[#9A958C]">{r.percentage != null ? `${r.percentage}%` : "-"}</td>
                      <td className="px-4 py-3 text-xs text-[#9A958C] max-w-[260px] line-clamp-2">{r.eligibility ?? "-"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                          r.isActive === 1
                            ? "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]"
                            : "border-[#B33030]/40 bg-[#B33030]/10 text-[#E08080]"
                        }`}>
                          {r.isActive === 1 ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <CmsModuleRowActions
                          endpoint={ENDPOINT}
                          id={r.id}
                          fields={FIELDS}
                          row={r as unknown as Record<string, string | number | boolean | null | undefined>}
                          entityName="Scholarship"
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
