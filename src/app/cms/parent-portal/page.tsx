import type { Metadata } from "next";
import { Users } from "lucide-react";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { EmptyState } from "@/components/cms/cms-ui-bits";
import { FadeIn } from "@/components/cms/cms-motion";
import {
  CmsModuleCreateButton,
  CmsModuleRowActions,
  type CrudField,
} from "@/components/cms/cms-module-crud";

export const metadata: Metadata = { title: "Parent Portal" };
export const dynamic = "force-dynamic";

const ENDPOINT = "/api/admin/parent-portal";

const FIELDS: CrudField[] = [
  { name: "name", label: "Parent / Guardian Name", type: "text", required: true, placeholder: "Mr. Khan" },
  { name: "email", label: "Email", type: "email", required: true, placeholder: "parent@example.com" },
  { name: "phone", label: "Phone", type: "tel", placeholder: "+92 300 1234567" },
  { name: "cnic", label: "CNIC", type: "text", placeholder: "12345-1234567-1" },
  { name: "occupation", label: "Occupation", type: "text", placeholder: "Doctor" },
  { name: "address", label: "Address", type: "textarea", placeholder: "Street, City" },
];

type ParentRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  cnic: string | null;
  occupation: string | null;
  address: string | null;
  isActive: number;
  createdAt: string;
};

export default async function CmsParentPortalPage() {
  const rows = await d1Query<ParentRow>(
    `SELECT * FROM Parent ORDER BY datetime(createdAt) DESC LIMIT 100`,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Module 6 · Engagement"
        title="Parent Portal"
        description={`${rows.length} parent record${rows.length === 1 ? "" : "s"} · contact directory for guardians of enrolled students`}
        actions={<CmsModuleCreateButton endpoint={ENDPOINT} fields={FIELDS} entityName="Parent" label="New Parent" />}
      />

      <FadeIn>
        {rows.length === 0 ? (
          <EmptyState
            icon={<Users className="size-5" />}
            title="No parent records yet"
            description="Add parent / guardian accounts so they can receive updates, attendance and fee notifications."
            action={null}
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#232323] bg-[#0F0F0F]">
            <div className="max-h-[70vh] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-[#181818] text-left">
                  <tr className="border-b border-[#232323] text-[#9A958C]">
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Name</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Contact</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">CNIC</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Occupation</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Status</th>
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
                      <td className="px-4 py-3 text-[#9A958C]">
                        <div className="text-xs">{r.email}</div>
                        {r.phone ? (
                          <div className="text-xs text-[#6E6A63]">{r.phone}</div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#9A958C]">{r.cnic ?? "-"}</td>
                      <td className="px-4 py-3 text-[#9A958C]">{r.occupation ?? "-"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                          r.isActive === 1
                            ? "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]"
                            : "border-[#B33030]/40 bg-[#B33030]/10 text-[#E08080]"
                        }`}>
                          {r.isActive === 1 ? "Active" : "Inactive"}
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
                          entityName="Parent"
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
