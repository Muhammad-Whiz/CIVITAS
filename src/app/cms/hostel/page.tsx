import type { Metadata } from "next";
import { Building2 } from "lucide-react";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { EmptyState } from "@/components/cms/cms-ui-bits";
import { FadeIn } from "@/components/cms/cms-motion";
import {
  CmsModuleCreateButton,
  CmsModuleRowActions,
  type CrudField,
} from "@/components/cms/cms-module-crud";

export const metadata: Metadata = { title: "Hostel" };
export const dynamic = "force-dynamic";

const ENDPOINT = "/api/admin/hostel";

const FIELDS: CrudField[] = [
  { name: "name", label: "Hostel Name", type: "text", required: true, placeholder: "e.g. Boys Hostel A" },
  {
    name: "type",
    label: "Type",
    type: "select",
    options: [
      { label: "Male", value: "male" },
      { label: "Female", value: "female" },
      { label: "Mixed", value: "mixed" },
    ],
  },
  { name: "wardenName", label: "Warden Name", type: "text", placeholder: "Mr. Khan" },
  { name: "wardenPhone", label: "Warden Phone", type: "tel", placeholder: "+92 300 1234567" },
  { name: "capacity", label: "Capacity", type: "number", required: true, placeholder: "120" },
  { name: "address", label: "Address", type: "textarea", placeholder: "Street, City" },
];

type HostelRow = {
  id: string;
  name: string;
  type: string;
  wardenName: string | null;
  wardenPhone: string | null;
  capacity: number;
  address: string | null;
  createdAt: string;
};

export default async function CmsHostelPage() {
  const rows = await d1Query<HostelRow>(
    `SELECT * FROM Hostel ORDER BY datetime(createdAt) DESC LIMIT 100`,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Module 7 · Campus Operations"
        title="Hostel Management"
        description={`${rows.length} hostel record${rows.length === 1 ? "" : "s"} · warden, capacity, gender and address`}
        actions={<CmsModuleCreateButton endpoint={ENDPOINT} fields={FIELDS} entityName="Hostel" label="New Hostel" />}
      />

      <FadeIn>
        {rows.length === 0 ? (
          <EmptyState
            icon={<Building2 className="size-5" />}
            title="No hostels yet"
            description="Add hostel records with warden details, capacity and gender allocation."
            action={null}
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#232323] bg-[#0F0F0F]">
            <div className="max-h-[70vh] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-[#181818] text-left">
                  <tr className="border-b border-[#232323] text-[#9A958C]">
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Hostel</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Type</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Warden</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Capacity</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Created</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-b border-[#1A1A1A] transition-colors hover:bg-[#181818]">
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#F8F6F0]">{r.name}</div>
                        {r.address ? (
                          <div className="text-xs text-[#6E6A63]">{r.address}</div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                          r.type === "female"
                            ? "border-[#7C5C9A]/40 bg-[#7C5C9A]/10 text-[#A88BC9]"
                            : r.type === "mixed"
                              ? "border-[#3D7AA8]/40 bg-[#3D7AA8]/10 text-[#7FB0D8]"
                              : "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]"
                        }`}>
                          {r.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#9A958C]">
                        {r.wardenName ? (
                          <div className="text-xs">{r.wardenName}</div>
                        ) : null}
                        {r.wardenPhone ? (
                          <div className="text-xs text-[#6E6A63]">{r.wardenPhone}</div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#9A958C]">{r.capacity}</td>
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums text-xs text-[#6E6A63]">
                        {r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <CmsModuleRowActions
                          endpoint={ENDPOINT}
                          id={r.id}
                          fields={FIELDS}
                          row={r as unknown as Record<string, string | number | boolean | null | undefined>}
                          entityName="Hostel"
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
