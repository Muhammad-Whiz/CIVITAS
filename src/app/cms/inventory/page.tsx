import type { Metadata } from "next";
import { Truck } from "lucide-react";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { EmptyState } from "@/components/cms/cms-ui-bits";
import { FadeIn } from "@/components/cms/cms-motion";
import {
  CmsModuleCreateButton,
  CmsModuleRowActions,
  type CrudField,
} from "@/components/cms/cms-module-crud";

export const metadata: Metadata = { title: "Inventory & Vendors" };
export const dynamic = "force-dynamic";

const ENDPOINT = "/api/admin/inventory";

const FIELDS: CrudField[] = [
  { name: "name", label: "Vendor Name", type: "text", required: true, placeholder: "e.g. Medical Supplies Co." },
  {
    name: "category",
    label: "Category",
    type: "select",
    options: [
      { label: "General", value: "general" },
      { label: "Medical", value: "medical" },
      { label: "Stationery", value: "stationery" },
      { label: "Equipment", value: "equipment" },
      { label: "Services", value: "services" },
    ],
  },
  { name: "contactPerson", label: "Contact Person", type: "text", placeholder: "Mr. Ahmed" },
  { name: "phone", label: "Phone", type: "tel", placeholder: "+92 300 1234567" },
  { name: "email", label: "Email", type: "email", placeholder: "info@vendor.com" },
  { name: "gstNumber", label: "GST / NTN Number", type: "text", placeholder: "1234567-8" },
  { name: "address", label: "Address", type: "textarea", placeholder: "Street, City" },
];

type VendorRow = {
  id: string;
  name: string;
  category: string;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  gstNumber: string | null;
  isActive: number;
  createdAt: string;
};

export default async function CmsInventoryPage() {
  const rows = await d1Query<VendorRow>(
    `SELECT * FROM Vendor ORDER BY datetime(createdAt) DESC LIMIT 100`,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Module 5 · Finance & Inventory"
        title="Inventory & Vendor Management"
        description={`${rows.length} vendor record${rows.length === 1 ? "" : "s"} · supplier directory with contact, GST, category and active status`}
        actions={<CmsModuleCreateButton endpoint={ENDPOINT} fields={FIELDS} entityName="Vendor" label="New Vendor" />}
      />

      <FadeIn>
        {rows.length === 0 ? (
          <EmptyState
            icon={<Truck className="size-5" />}
            title="No vendors yet"
            description="Add supplier records with contact details, GST numbers and category for procurement tracking."
            action={null}
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#232323] bg-[#0F0F0F]">
            <div className="max-h-[70vh] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-[#181818] text-left">
                  <tr className="border-b border-[#232323] text-[#9A958C]">
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Vendor</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Category</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Contact</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">GST / NTN</th>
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
                      <td className="px-4 py-3">
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#9A958C]">{r.category}</span>
                      </td>
                      <td className="px-4 py-3 text-[#9A958C]">
                        {r.contactPerson ? (
                          <div className="text-xs">{r.contactPerson}</div>
                        ) : null}
                        {r.phone ? (
                          <div className="text-xs text-[#6E6A63]">{r.phone}</div>
                        ) : null}
                        {r.email ? (
                          <div className="text-xs text-[#6E6A63]">{r.email}</div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#9A958C]">{r.gstNumber ?? "-"}</td>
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
                          entityName="Vendor"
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
