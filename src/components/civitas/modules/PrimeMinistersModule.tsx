"use client";

/**
 * Prime Ministers of Pakistan (1973–2026) — full research register.
 * Renders public/data/research/pm_history.json: 16 elected + 8 caretaker prime
 * ministers with tenure, party, home province → district → town and the NA
 * constituency that elected them. Content is transcribed word-for-word from the
 * verified CIVITAS research tables (ECP records / NA archives / Wikipedia
 * cross-check, 21 Dec 2026). Dark emerald/gold theme, no emojis.
 */
import { useEffect, useState } from "react";

type ElectedRow = {
  no: number;
  name: string;
  tenure: string;
  party: string;
  province: string;
  homeDistrictTown: string;
  constituency: string;
};
type CaretakerRow = {
  no: number;
  name: string;
  period: string;
  affiliation: string;
  province: string;
  homeDistrictTown: string;
  constituency: string | null;
};
type PmHistory = {
  meta: {
    title: string;
    retrieved: string;
    policy: string;
    scope: { electedPrimeMinisters: number; caretakerPrimeMinisters: number; coverage: string };
    sources: string[];
  };
  elected: ElectedRow[];
  caretakers: CaretakerRow[];
  keyFacts: string[];
  provenanceNote: string;
};

const PARTY_COLOR: Record<string, string> = {
  PPP: "#a8323e",
  "PML-N": "#d6ad58",
  "PML-Q": "#a08a50",
  PTI: "#b3543c",
  IND: "#8a9188",
  CARETAKER: "#7d8a7f",
};

function partyKey(row: { party?: string; affiliation?: string }): string {
  const s = `${row.party ?? row.affiliation ?? ""}`.toUpperCase();
  if (s.includes("PEOPLES PARTY") || s.includes("PEOPLE'S PARTY")) return "PPP";
  if (s.includes("PML-N") || (s.includes("MUSLIM LEAGUE") && s.includes("NAWAZ"))) return "PML-N";
  if (s.includes("PML-Q") || s.includes("QUAID")) return "PML-Q";
  if (s.includes("TEHREEK-E-INS")) return "PTI";
  if (s.includes("CARETAKER") || s.includes("INDEPENDENT") || s.includes("SENATOR") || s.includes("TECHNOCRAT")) return "CARETAKER";
  return "IND";
}

function Dot({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: color }} aria-hidden />
      <span>{label}</span>
    </span>
  );
}

export default function PrimeMinistersModule() {
  const [data, setData] = useState<PmHistory | null>(null);

  useEffect(() => {
    fetch("/data/research/pm_history.json")
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  return (
    <section className="rounded-[10px] border border-[var(--cv-line)] bg-[var(--cv-bg-navy)] p-4" aria-label="Prime Ministers of Pakistan register">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <h2 className="text-[13px] font-bold uppercase tracking-[0.14em] text-[var(--cv-gold-bright)]">Prime Ministers of Pakistan (1973–2026)</h2>
        <p className="cv-spec-quote text-[11px] italic">
          full names, political parties, tenures and home regions — province, district and town — for every elected and caretaker prime minister, with the National Assembly constituency that elected them
        </p>
      </div>

      <p className="mt-3 max-w-4xl text-[12.5px] leading-relaxed text-[var(--cv-ink-soft)]">
        Every Prime Minister of Pakistan governs the entire federation — the provinces of Punjab, Sindh, Khyber Pakhtunkhwa and Balochistan, the
        Islamabad Capital Territory, and the territories of Azad Jammu &amp; Kashmir and Gilgit-Baltistan — from the capital, Islamabad. The Province,
        District and Town fields below therefore record each leader&apos;s own home base: the province, district and town the leader comes from, together
        with the National Assembly constituency that elected them.
      </p>

      {data ? (
        <>
          <div className="mt-3 flex flex-wrap gap-2 text-[11.5px]">
            <span className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] px-3 py-1.5">
              <span className="font-mono font-bold text-[var(--cv-gold-bright)]">{data.meta.scope.electedPrimeMinisters}</span> elected prime ministers
            </span>
            <span className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] px-3 py-1.5">
              <span className="font-mono font-bold text-[var(--cv-gold-bright)]">{data.meta.scope.caretakerPrimeMinisters}</span> caretaker prime ministers
            </span>
            <span className="rounded-[8px] border border-[var(--cv-line)] bg-[var(--cv-navy-2)] px-3 py-1.5 text-[var(--cv-ink-soft)]">{data.meta.scope.coverage}</span>
          </div>

          {/* Table 1 — elected */}
          <h3 className="mt-5 text-[12px] font-bold uppercase tracking-[0.12em] text-[var(--cv-gold)]">1. Elected Prime Ministers (1973 – 2026)</h3>
          <p className="mt-1 text-[11px] text-[var(--cv-grey)]">Table 1. Elected Prime Ministers of Pakistan — tenure, party and home base</p>
          <div className="mt-2 overflow-x-auto scroll-slim rounded-[10px] border border-[var(--cv-line)]">
            <table className="w-full min-w-[980px] border-collapse text-left text-[12px]">
              <thead>
                <tr className="bg-[var(--cv-navy-2)]">
                  {["No.", "Prime Minister (full name)", "Tenure", "Political Party", "Province", "Home District – Town", "Constituency"].map((h) => (
                    <th key={h} scope="col" className="border-b border-[var(--cv-line)] px-3 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-[var(--cv-gold-bright)]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.elected.map((r, i) => (
                  <tr key={r.no} className={i % 2 === 1 ? "bg-[var(--cv-navy-2)]/40" : undefined}>
                    <td className="border-b border-[var(--cv-line)]/50 px-3 py-2.5 font-mono text-[11px] text-[var(--cv-grey)]">{r.no}</td>
                    <td className="border-b border-[var(--cv-line)]/50 px-3 py-2.5 font-semibold text-[var(--cv-ink)]">
                      <Dot color={PARTY_COLOR[partyKey(r)]} label={r.name} />
                    </td>
                    <td className="border-b border-[var(--cv-line)]/50 px-3 py-2.5 font-mono text-[11px] text-[var(--cv-ink-soft)]">{r.tenure}</td>
                    <td className="border-b border-[var(--cv-line)]/50 px-3 py-2.5 text-[var(--cv-ink-soft)]">{r.party}</td>
                    <td className="border-b border-[var(--cv-line)]/50 px-3 py-2.5 text-[var(--cv-ink-soft)]">{r.province}</td>
                    <td className="border-b border-[var(--cv-line)]/50 px-3 py-2.5 text-[var(--cv-ink-soft)]">{r.homeDistrictTown}</td>
                    <td className="border-b border-[var(--cv-line)]/50 px-3 py-2.5 font-mono text-[11px] text-[var(--cv-ink-soft)]">{r.constituency}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table 2 — caretakers */}
          <h3 className="mt-5 text-[12px] font-bold uppercase tracking-[0.12em] text-[var(--cv-gold)]">2. Caretaker Prime Ministers</h3>
          <p className="mt-1 text-[11px] text-[var(--cv-grey)]">Table 2. Caretaker Prime Ministers — period, affiliation and home base</p>
          <div className="mt-2 overflow-x-auto scroll-slim rounded-[10px] border border-[var(--cv-line)]">
            <table className="w-full min-w-[820px] border-collapse text-left text-[12px]">
              <thead>
                <tr className="bg-[var(--cv-navy-2)]">
                  {["No.", "Name", "Caretaker Period", "Affiliation", "Province", "Home District – Town"].map((h) => (
                    <th key={h} scope="col" className="border-b border-[var(--cv-line)] px-3 py-2.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-[var(--cv-gold-bright)]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.caretakers.map((r, i) => (
                  <tr key={r.no} className={i % 2 === 1 ? "bg-[var(--cv-navy-2)]/40" : undefined}>
                    <td className="border-b border-[var(--cv-line)]/50 px-3 py-2.5 font-mono text-[11px] text-[var(--cv-grey)]">{r.no}</td>
                    <td className="border-b border-[var(--cv-line)]/50 px-3 py-2.5 font-semibold text-[var(--cv-ink)]">
                      <Dot color={PARTY_COLOR[partyKey(r)]} label={r.name} />
                    </td>
                    <td className="border-b border-[var(--cv-line)]/50 px-3 py-2.5 font-mono text-[11px] text-[var(--cv-ink-soft)]">{r.period}</td>
                    <td className="border-b border-[var(--cv-line)]/50 px-3 py-2.5 text-[var(--cv-ink-soft)]">{r.affiliation}</td>
                    <td className="border-b border-[var(--cv-line)]/50 px-3 py-2.5 text-[var(--cv-ink-soft)]">{r.province}</td>
                    <td className="border-b border-[var(--cv-line)]/50 px-3 py-2.5 text-[var(--cv-ink-soft)]">{r.homeDistrictTown}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Key facts */}
          <h3 className="mt-5 text-[12px] font-bold uppercase tracking-[0.12em] text-[var(--cv-gold)]">3. Key facts and notes</h3>
          <ul className="mt-2 space-y-1.5">
            {data.keyFacts.map((f) => (
              <li key={f.slice(0, 40)} className="flex gap-2 text-[12.5px] leading-relaxed text-[var(--cv-ink-soft)]">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--cv-gold)]" aria-hidden />
                <span>{f}</span>
              </li>
            ))}
          </ul>

          <p className="mt-4 border-t border-[var(--cv-line)]/60 pt-3 text-[10.5px] italic leading-relaxed text-[var(--cv-grey)]">
            {data.provenanceNote} Retrieved: {data.meta.retrieved}. Sources: {data.meta.sources.join(" · ")}.
          </p>
        </>
      ) : (
        <p className="mt-3 text-[12px] text-[var(--cv-ink-soft)]" role="status">loading the verified prime-minister register…</p>
      )}
    </section>
  );
}
