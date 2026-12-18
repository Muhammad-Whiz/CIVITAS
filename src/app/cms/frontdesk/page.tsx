import type { Metadata } from "next";
import { UserCheck } from "lucide-react";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { EmptyState } from "@/components/cms/cms-ui-bits";
import { FadeIn } from "@/components/cms/cms-motion";
import {
  CmsModuleCreateButton,
  CmsModuleRowActions,
  type CrudField,
} from "@/components/cms/cms-module-crud";

export const metadata: Metadata = { title: "Front Desk" };
export const dynamic = "force-dynamic";

const ENDPOINT = "/api/admin/frontdesk";

const FIELDS: CrudField[] = [
  { name: "visitorName", label: "Visitor Name", type: "text", required: true, placeholder: "Mr. Smith" },
  { name: "cnic", label: "CNIC", type: "text", placeholder: "12345-1234567-1" },
  { name: "phone", label: "Phone", type: "tel", placeholder: "+92 300 1234567" },
  { name: "purpose", label: "Purpose", type: "text", required: true, placeholder: "Admission inquiry" },
  { name: "personToMeet", label: "Person To Meet", type: "text", required: true, placeholder: "Dr. Khan" },
  { name: "checkInAt", label: "Check-In Time", type: "datetime-local" },
  { name: "checkOutAt", label: "Check-Out Time", type: "datetime-local" },
  {
    name: "status",
    label: "Status",
    type: "select",
    options: [
      { label: "Checked In", value: "checked_in" },
      { label: "Checked Out", value: "checked_out" },
    ],
  },
  { name: "notes", label: "Notes", type: "textarea", placeholder: "Any remarks…" },
];

type VisitorLogRow = {
  id: string;
  visitorName: string;
  cnic: string | null;
  phone: string | null;
  purpose: string;
  personToMeet: string;
  checkInAt: string;
  checkOutAt: string | null;
  status: string;
  notes: string | null;
};

function fmt(v: string | null): string {
  if (!v) return "-";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Karachi",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

export default async function CmsFrontDeskPage() {
  const rows = await d1Query<VisitorLogRow>(
    `SELECT * FROM VisitorLog ORDER BY datetime(checkInAt) DESC LIMIT 100`,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Module 7 · Campus Operations"
        title="Front Desk · Visitor Log"
        description={`${rows.length} visitor record${rows.length === 1 ? "" : "s"} · check-in / check-out, host and purpose`}
        actions={<CmsModuleCreateButton endpoint={ENDPOINT} fields={FIELDS} entityName="Visitor" label="New Visitor" />}
      />

      <FadeIn>
        {rows.length === 0 ? (
          <EmptyState
            icon={<UserCheck className="size-5" />}
            title="No visitor records yet"
            description="Log visitor check-ins with purpose, person-to-meet and contact details."
            action={null}
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#232323] bg-[#0F0F0F]">
            <div className="max-h-[70vh] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-[#181818] text-left">
                  <tr className="border-b border-[#232323] text-[#9A958C]">
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Visitor</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Purpose</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Host</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Check-In</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Check-Out</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-b border-[#1A1A1A] transition-colors hover:bg-[#181818]">
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#F8F6F0]">{r.visitorName}</div>
                        <div className="text-xs text-[#6E6A63]">{r.phone ?? r.cnic ?? ""}</div>
                      </td>
                      <td className="px-4 py-3 text-[#9A958C]">{r.purpose}</td>
                      <td className="px-4 py-3 text-[#9A958C]">{r.personToMeet}</td>
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums text-xs text-[#9A958C]">{fmt(r.checkInAt)}</td>
                      <td className="px-4 py-3 whitespace-nowrap tabular-nums text-xs text-[#6E6A63]">{fmt(r.checkOutAt)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                          r.status === "checked_out"
                            ? "border-[#3D7AA8]/40 bg-[#3D7AA8]/10 text-[#7FB0D8]"
                            : "border-[#2E7D6B]/40 bg-[#2E7D6B]/10 text-[#7BC4B0]"
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <CmsModuleRowActions
                          endpoint={ENDPOINT}
                          id={r.id}
                          fields={FIELDS}
                          row={r as unknown as Record<string, string | number | boolean | null | undefined>}
                          entityName="Visitor"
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
