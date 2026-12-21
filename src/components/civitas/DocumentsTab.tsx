"use client";

import { fetchJson } from "@/lib/civitas";

type Doc = {
  file: string;
  title: string;
  kind: "founder-research" | "platform";
  format: string;
  desc: string;
};

const DOCS: Doc[] = [
  { file: "/data/documents/CIVITAS_Report_Vol0_Baseline_and_Swat_Pilot.pdf", title: "Volume 0 — Baseline & Swat Pilot", kind: "founder-research", format: "PDF", desc: "The founder's verified baseline study and the Swat district pilot profile." },
  { file: "/data/documents/CIVITAS_Doc1_Regional_Intelligence_Report.pdf", title: "Doc 1 — Regional Intelligence Report", kind: "founder-research", format: "PDF", desc: "Comprehensive geography, administration, population, history and infrastructure research." },
  { file: "/data/documents/CIVITAS_Doc12_Executive_Strategic_Assessment.pdf", title: "Doc 12 — Executive Strategic Assessment", kind: "founder-research", format: "PDF", desc: "Condition, problems, opportunities, priorities and costs — the executive synthesis." },
  { file: "/data/documents/CIVITAS_Stage1_Research_Architecture.pdf", title: "Stage 1 — Research Architecture", kind: "founder-research", format: "PDF", desc: "Research design, source hierarchy and data standards." },
  { file: "/data/documents/CIVITAS_Stage1_Research_Design_and_Source_Catalogue.pdf", title: "Stage 1 — Design & Source Catalogue", kind: "founder-research", format: "PDF", desc: "Full source catalogue with dates, licensing and verification status." },
  { file: "/data/documents/CIVITAS_1000_Task_Master_Register.xlsx", title: "Master Research Register — tasks 0001–1000", kind: "founder-research", format: "XLSX", desc: "Workstreams 01–20 with per-task metadata." },
  { file: "/data/documents/CIVITAS_City_Intelligence_Register_Tasks_1001-2000.xlsx", title: "City Intelligence Register — tasks 1001–2000", kind: "founder-research", format: "XLSX", desc: "Workstreams 21–40: city-by-city intelligence tasks." },
  { file: "/data/documents/CIVITAS_Core_Dataset_and_Catalogues.xlsx", title: "Core Dataset & Catalogues", kind: "founder-research", format: "XLSX", desc: "Districts, budgets, infrastructure, disasters, elections, sources — the verified core." },
];

export default function DocumentsTab() {
  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-3xl">Documents &amp; source archive</h1>
        <p className="mt-1.5 text-[12.5px] text-[#9aa69b] max-w-3xl">
          The founder&apos;s full research package (downloaded from the shared archive on 17 Dec 2026) plus platform
          datasets — all mirrored in the public GitHub repository so nothing is ever lost. GIS files are directly
          downloadable below.
        </p>
      </header>

      <section className="grid md:grid-cols-2 gap-4">
        {DOCS.map((d) => (
          <a key={d.file} href={d.file} target="_blank" rel="noreferrer"
            className="border border-[#26302a] bg-[#121814] rounded-xl p-4 hover:border-[#d6ad58] transition-colors group">
            <div className="flex items-center justify-between">
              <span className="font-data text-[9.5px] px-2 py-0.5 rounded border border-[#3a463d] text-[#d6ad58]">{d.format}</span>
              <span className="text-[11px] text-[#7d8a7f] group-hover:text-[#d6ad58]">download ↗</span>
            </div>
            <h3 className="mt-2.5 text-[14px] font-semibold text-[#edf2ec]">{d.title}</h3>
            <p className="mt-1 text-[11.5px] text-[#9aa69b] leading-snug">{d.desc}</p>
            <div className="mt-2 font-data text-[9.5px] text-[#5f6d60]">
              {d.kind === "founder-research" ? "founder research package (verified)" : "platform dataset"}
            </div>
          </a>
        ))}
      </section>

      <section className="border border-[#26302a] rounded-xl bg-[#121814] p-5">
        <h2 className="font-display text-xl mb-1">GIS downloads</h2>
        <p className="text-[11.5px] text-[#7d8a7f] mb-3">Real geographic files with licences — usable in QGIS / ArcGIS / any GeoJSON tool.</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            ["/data/geo/northern_districts.geojson", "Northern districts (60)", "HDX COD-AB + joined census/election data"],
            ["/data/geo/cities.geojson", "Cities & settlements (478)", "Wikidata P625 + Wikipedia coordinates, PBS 2023 census populations where published"],
            ["/data/geo/infra.geojson", "Infrastructure landmarks", "Verified asset points"],
            ["/data/tasks.csv", "2,000-task register (CSV)", "Spreadsheet-compatible export"],
          ].map(([href, title, desc]) => (
            <a key={href} href={href} download className="border border-[#26302a] rounded-lg p-3 hover:border-[#d6ad58] transition-colors">
              <div className="text-[12.5px] font-medium text-[#edf2ec]">{title}</div>
              <div className="text-[10.5px] text-[#7d8a7f] mt-0.5">{desc}</div>
            </a>
          ))}
        </div>
      </section>

      <section className="border border-[#26302a] rounded-xl bg-[#0a0e0b] p-5">
        <h2 className="font-display text-lg mb-2">Licensing &amp; terms</h2>
        <ul className="text-[11.5px] text-[#9aa69b] space-y-1.5">
          <li>• Boundaries: UN OCHA COD-AB — open common dataset; verify per-file licence notes on data.humdata.org.</li>
          <li>• Census figures: Pakistan Bureau of Statistics 2023 census (public); GB P&amp;D Department count 2023; AJK Statistical Year Book (2017 census).</li>
          <li>• Election results: ECP gazettes, retrieved via Wikipedia tables on 17 Dec 2026 (with live cross-checks).</li>
          <li>• Basemap: © OpenStreetMap contributors (ODbL).</li>
          <li>• Founder documents: private research archive, published here at the founder&apos;s direction.</li>
        </ul>
      </section>
    </div>
  );
}
