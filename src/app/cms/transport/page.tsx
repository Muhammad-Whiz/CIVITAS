import type { Metadata } from "next";
import { Bus } from "lucide-react";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { EmptyState } from "@/components/cms/cms-ui-bits";
import { FadeIn } from "@/components/cms/cms-motion";
import {
  CmsModuleCreateButton,
  CmsModuleRowActions,
  type CrudField,
} from "@/components/cms/cms-module-crud";

export const metadata: Metadata = { title: "Transport" };
export const dynamic = "force-dynamic";

const ENDPOINT = "/api/admin/transport";

const FIELDS: CrudField[] = [
  { name: "routeName", label: "Route Name", type: "text", required: true, placeholder: "e.g. Route A: City to Campus" },
  { name: "routeCode", label: "Route Code", type: "text", required: true, placeholder: "RT-A" },
  { name: "startPoint", label: "Start Point", type: "text", required: true, placeholder: "City Centre" },
  { name: "endPoint", label: "End Point", type: "text", required: true, placeholder: "Campus" },
  { name: "distanceKm", label: "Distance (km)", type: "number", placeholder: "15" },
  { name: "monthlyFare", label: "Monthly Fare (PKR)", type: "number", placeholder: "2500", step: "0.01" },
  { name: "stopsJson", label: "Stops JSON", type: "textarea", placeholder: "[{\"name\":\"Stop 1\",\"time\":\"07:00\",\"fare\":50}]" },
];

type TransportRouteRow = {
  id: string;
  routeName: string;
  routeCode: string;
  startPoint: string;
  endPoint: string;
  stopsJson: string | null;
  distanceKm: number;
  monthlyFare: number;
  isActive: number;
};

const pkrFmt = new Intl.NumberFormat("en-PK", { style: "currency", currency: "PKR", maximumFractionDigits: 0 });

export default async function CmsTransportPage() {
  const rows = await d1Query<TransportRouteRow>(
    `SELECT * FROM TransportRoute ORDER BY routeName ASC LIMIT 100`,
  );

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Module 7 · Campus Operations"
        title="Transport Management"
        description={`${rows.length} route record${rows.length === 1 ? "" : "s"} · route, stops, fare, distance and active status`}
        actions={<CmsModuleCreateButton endpoint={ENDPOINT} fields={FIELDS} entityName="Route" label="New Route" />}
      />

      <FadeIn>
        {rows.length === 0 ? (
          <EmptyState
            icon={<Bus className="size-5" />}
            title="No transport routes yet"
            description="Add bus routes with start/end points, stops, distance and monthly fare."
            action={null}
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#232323] bg-[#0F0F0F]">
            <div className="max-h-[70vh] overflow-y-auto">
              <table className="w-full text-sm">
                <thead className="sticky top-0 z-10 bg-[#181818] text-left">
                  <tr className="border-b border-[#232323] text-[#9A958C]">
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Route</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Path</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Distance</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Monthly Fare</th>
                    <th className="px-4 py-3 text-xs font-medium uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-b border-[#1A1A1A] transition-colors hover:bg-[#181818]">
                      <td className="px-4 py-3">
                        <div className="font-medium text-[#F8F6F0]">{r.routeName}</div>
                        <div className="font-mono text-xs text-[#6E6A63]">{r.routeCode}</div>
                      </td>
                      <td className="px-4 py-3 text-[#9A958C]">
                        <div className="text-xs">{r.startPoint}</div>
                        <div className="text-xs text-[#6E6A63]">→ {r.endPoint}</div>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#9A958C]">{r.distanceKm} km</td>
                      <td className="px-4 py-3 tabular-nums text-[#F8F6F0]">{pkrFmt.format(Math.round(r.monthlyFare))}</td>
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
                          entityName="Route"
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
