// CIVITAS shared types, formatters and constants
export type DistrictProps = {
  name: string;
  rawName: string;
  region: "KP" | "GB" | "AJK";
  division: string;
  pcode: string;
  areaKm2?: number;
  areaKm2Wiki?: number;
  pop2023?: number;
  pop2017?: number;
  pop1998?: number;
  pop1981?: number;
  pop1971?: number;
  pop1961?: number;
  density?: number;
  literacy?: number;
  growth1998_2023?: number;
  hq?: string;
  tehsils?: number;
  dataConfidence?: string;
  popSource?: string;
  election2024?: {
    seats: number; PTI: number; JUI_F: number; PML_N: number;
    PPP: number; PTI_P: number; ANP: number; IND: number;
  };
  winner2024?: string;
  winnerParty2024?: string;
  labelPoint?: [number, number];
  src: string;
};

export type RegionRow = {
  Region: string;
  Status: string;
  Population: number;
  "Pop. reference year": string;
  "Area (km2)": number;
  Divisions: number;
  Districts: string;
  Capital: string;
  Literacy: string;
  Notes: string;
  Confidence: string;
};

export const PARTY_META: Record<string, { label: string; color: string; short: string }> = {
  PTI: { label: "Pakistan Tehreek-e-Insaf", color: "#b3543c", short: "PTI" },
  PTI_P: { label: "PTI Parliamentarians", color: "#c97a5a", short: "PTI-P" },
  JUI_F: { label: "Jamiat Ulema-e-Islam (F)", color: "#2e7d5b", short: "JUI-F" },
  PML_N: { label: "Pakistan Muslim League (Nawaz)", color: "#d6ad58", short: "PML-N" },
  PPP: { label: "Pakistan Peoples Party", color: "#a8323e", short: "PPP" },
  ANP: { label: "Awami National Party", color: "#c23b3b", short: "ANP" },
  IND: { label: "Independents", color: "#8a9188", short: "IND" },
  AJKMC: { label: "All J&K Muslim Conference", color: "#7a8a5a", short: "MC" },
  JKPP: { label: "Jammu Kashmir Peoples Party", color: "#5a7d6b", short: "JKPP" },
  JKADB: { label: "J&K Awami Dast-o-Bazu", color: "#9c6a3c", short: "JKADB" },
};

export const REGION_COLORS: Record<string, string> = {
  KP: "#4e9c6f",
  GB: "#d6ad58",
  AJK: "#c97a5a",
};

export function fmtNum(n?: number | null): string {
  if (n === undefined || n === null) return "—";
  return n.toLocaleString("en-US");
}

export function fmtPop(n?: number | null): string {
  if (n === undefined || n === null) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return `${n}`;
}

export async function fetchJson<T>(url: string): Promise<T> {
  // CIVITAS data updates every 57-minute cycle — never serve stale cached JSON.
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Failed to load ${url}: ${res.status}`);
  return res.json() as Promise<T>;
}

// colour scales (green -> amber -> rust; no blue/indigo)
export function scaleGreenAmber(t: number): string {
  // t in 0..1
  const stops = [
    [30, 45, 38],
    [46, 78, 58],
    [120, 116, 68],
    [179, 84, 60],
  ];
  const x = Math.max(0, Math.min(1, t)) * (stops.length - 1);
  const i = Math.floor(x);
  const f = x - i;
  const a = stops[Math.min(i, stops.length - 1)];
  const b = stops[Math.min(i + 1, stops.length - 1)];
  const mix = (k: number) => Math.round(a[k] + (b[k] - a[k]) * f);
  return `rgb(${mix(0)}, ${mix(1)}, ${mix(2)})`;
}

export function numericScale(v?: number | null, min = 0, max = 1): string {
  if (v === undefined || v === null) return "#1a221c";
  return scaleGreenAmber((v - min) / (max - min));
}
