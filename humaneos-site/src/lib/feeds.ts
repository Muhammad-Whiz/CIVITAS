/**
 * HUMANITY OS — live public crisis-feed integration.
 *
 * A real Phase 5 preview slice: the platform reads public situational
 * data from third-party providers at request time, caches it briefly
 * in instance memory, and reports per-feed health honestly:
 *
 *   live                  fetched successfully within the TTL
 *   cached                source unreachable; serving last-known-good
 *                         data with an explicit note
 *   unavailable           never fetched, or fetch failed with no cache
 *   configuration-required a real integration blocked on a provider
 *                         credential (e.g. ReliefWeb approved appname)
 *   planned               investigated pathway, not yet implemented
 *
 * Doctrine (Part 9H / ADR-006): Humanity OS never fabricates, alters
 * or extrapolates third-party records. If a feed is down, it says so.
 * Every item links back to its canonical source. No API keys are
 * required or embedded — everything below is public, keyless access.
 */

export type FeedHealth =
  | "live"
  | "cached"
  | "unavailable"
  | "configuration-required"
  | "planned";

export interface FeedItem {
  id: string;
  title: string;
  kind: string;
  place?: string;
  /** Event instant as reported by the provider (ISO 8601). */
  time: string;
  /** Canonical source page for this item — verification happens there. */
  url: string;
  lat?: number;
  lon?: number;
  extra?: string;
}

export interface FeedStatus {
  id: string;
  label: string;
  provider: string;
  docUrl: string;
  license: string;
  health: FeedHealth;
  /** When this instance last successfully fetched the source. */
  fetchedAt: string | null;
  /** Seconds a successful fetch is considered fresh. */
  ttlSeconds: number;
  /** Honest note when degraded, blocked or planned. Null when live. */
  note: string | null;
  items: FeedItem[];
}

/* ── Provider configuration ────────────────────────────────────── */

const USGS_URL =
  "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson";
const EONET_URL =
  "https://eonet.gsfc.nasa.gov/api/v3/events?status=open&limit=30&days=30";

const FETCH_TIMEOUT_MS = 12_000;
const USGS_TTL = 5 * 60; // USGS updates the summary feed every minute
const EONET_TTL = 15 * 60; // EONET events change on agency update cadence

async function fetchJson(url: string): Promise<unknown> {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: { accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`source responded HTTP ${res.status}`);
  return res.json();
}

/* ── USGS — M2.5+ earthquakes, past day ────────────────────────── */

interface UsgsFeature {
  id: string;
  properties: {
    mag: number | null;
    place: string | null;
    time: number | null;
    url: string | null;
    status: string | null;
  };
  geometry: { coordinates: [number, number, number] } | null;
}

async function fetchUsgs(): Promise<FeedItem[]> {
  const data = (await fetchJson(USGS_URL)) as { features?: UsgsFeature[] };
  const features = Array.isArray(data.features) ? data.features : [];
  const items: FeedItem[] = features.map((f) => {
    const mag = f.properties?.mag;
    const [lon, lat] = f.geometry?.coordinates ?? [undefined, undefined];
    return {
      id: `usgs:${f.id}`,
      title: f.properties?.place ?? "Unspecified region",
      kind: `Earthquake M${typeof mag === "number" ? mag.toFixed(1) : "?"}`,
      place: f.properties?.place ?? undefined,
      time: new Date(f.properties?.time ?? Date.now()).toISOString(),
      url: f.properties?.url ?? "https://earthquake.usgs.gov/earthquakes/map/",
      lat: typeof lat === "number" ? lat : undefined,
      lon: typeof lon === "number" ? lon : undefined,
      extra: f.properties?.status ? `USGS review status: ${f.properties.status}` : undefined,
    };
  });
  return items
    .sort((a, b) => Date.parse(b.time) - Date.parse(a.time))
    .slice(0, 25);
}

/* ── NASA EONET — open natural events ──────────────────────────── */

interface EonetEvent {
  id: string;
  title: string;
  link: string;
  categories: { id: string; title: string }[];
  sources: { id: string; url: string }[];
  geometry: {
    date: string;
    type: string;
    coordinates: number[] | number[][];
    magnitudeValue?: number;
    magnitudeUnit?: string;
  }[];
}

async function fetchEonet(): Promise<FeedItem[]> {
  const data = (await fetchJson(EONET_URL)) as { events?: EonetEvent[] };
  const events = Array.isArray(data.events) ? data.events : [];
  const items: FeedItem[] = events.map((e) => {
    const geo = e.geometry?.[0];
    const coords = Array.isArray(geo?.coordinates)
      ? (geo.coordinates[0] as number[])
      : [undefined, undefined];
    const [lon, lat] = Array.isArray(coords) ? coords : [undefined, undefined];
    const mag =
      typeof geo?.magnitudeValue === "number" && geo.magnitudeUnit
        ? ` (${geo.magnitudeValue} ${geo.magnitudeUnit})`
        : "";
    return {
      id: `eonet:${e.id}`,
      title: e.title,
      kind: `${e.categories?.[0]?.title ?? "Natural event"}${mag}`,
      time: geo?.date ? new Date(geo.date).toISOString() : new Date().toISOString(),
      url: e.sources?.[0]?.url || e.link,
      lat: typeof lat === "number" ? lat : undefined,
      lon: typeof lon === "number" ? lon : undefined,
      extra: e.sources?.[0] ? `Source agency: ${e.sources[0].id.toUpperCase()}` : undefined,
    };
  });
  return items
    .sort((a, b) => Date.parse(b.time) - Date.parse(a.time))
    .slice(0, 25);
}

/* ── Instance-memory cache with stale-while-error semantics ────── */

interface CacheEntry {
  items: FeedItem[];
  fetchedAt: number;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry>();

async function refresh(
  id: string,
  ttlSeconds: number,
  load: () => Promise<FeedItem[]>
): Promise<Pick<FeedStatus, "health" | "fetchedAt" | "note" | "items">> {
  const hit = cache.get(id);
  const now = Date.now();
  if (hit && hit.expiresAt > now) {
    return {
      health: "live",
      fetchedAt: new Date(hit.fetchedAt).toISOString(),
      note: null,
      items: hit.items,
    };
  }
  try {
    const items = await load();
    cache.set(id, {
      items,
      fetchedAt: now,
      expiresAt: now + ttlSeconds * 1000,
    });
    return {
      health: "live",
      fetchedAt: new Date(now).toISOString(),
      note: null,
      items,
    };
  } catch (err) {
    const reason = err instanceof Error ? err.message : "unknown fetch failure";
    if (hit) {
      return {
        health: "cached",
        fetchedAt: new Date(hit.fetchedAt).toISOString(),
        note: `Source unreachable at last attempt (${reason}). Serving last known good data from ${new Date(
          hit.fetchedAt
        ).toISOString()} — verify at source before operational use.`,
        items: hit.items,
      };
    }
    return {
      health: "unavailable",
      fetchedAt: null,
      note: `Source unreachable and no cached copy exists (${reason}). Humanity OS does not substitute simulated or invented records for a live feed.`,
      items: [],
    };
  }
}

/* ── Public surface ────────────────────────────────────────────── */

export async function getFeedStatuses(): Promise<FeedStatus[]> {
  const [usgs, eonet] = await Promise.all([
    refresh("usgs", USGS_TTL, fetchUsgs),
    refresh("eonet", EONET_TTL, fetchEonet),
  ]);

  return [
    {
      id: "usgs",
      label: "USGS Earthquake Hazards — M2.5+, past day",
      provider: "U.S. Geological Survey",
      docUrl: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php",
      license: "U.S. Government work — public domain",
      ttlSeconds: USGS_TTL,
      ...usgs,
    },
    {
      id: "eonet",
      label: "NASA EONET — open natural events",
      provider: "NASA Earth Observatory (EONET v3)",
      docUrl: "https://eonet.gsfc.nasa.gov/docs/v3",
      license: "NASA open data — public use guidelines apply",
      ttlSeconds: EONET_TTL,
      ...eonet,
    },
  ];
}

/**
 * Integration registry — the investigated Phase 5 pathways and their
 * honest state. Every row below reflects an actually-observed result,
 * not aspiration: ReliefWeb v1 was retired (HTTP 410) and v2 requires
 * an approved, registered appname; GDACS event endpoints returned 404
 * at the time of integration; FIRMS/Copernicus require registered
 * credentials or carry licence conditions we do not yet hold.
 */
export interface RegistryRow {
  id: string;
  provider: string;
  pathway: string;
  status: FeedHealth;
  note: string;
  docUrl: string;
}

export function getIntegrationRegistry(): RegistryRow[] {
  return [
    {
      id: "usgs",
      provider: "USGS Earthquake Hazards Program",
      pathway: "Live situational feed (M2.5+ past day)",
      status: "live",
      note: "Public GeoJSON, keyless. Integrated and served with per-fetch freshness + health.",
      docUrl: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php",
    },
    {
      id: "eonet",
      provider: "NASA EONET v3",
      pathway: "Live natural-event feed (wildfire, severe storm, volcano, sea/lake ice)",
      status: "live",
      note: "Public JSON, keyless. Integrated and served with per-fetch freshness + health.",
      docUrl: "https://eonet.gsfc.nasa.gov/docs/v3",
    },
    {
      id: "reliefweb",
      provider: "ReliefWeb (OCHA)",
      pathway: "Disaster reports feed",
      status: "configuration-required",
      note: "v1 API retired (HTTP 410). v2 requires an approved appname registered with ReliefWeb. Interface designed; awaiting credential — no connection is claimed.",
      docUrl: "https://apidoc.reliefweb.int/",
    },
    {
      id: "gdacs",
      provider: "GDACS (EC/JRC)",
      pathway: "Multi-hazard alert events",
      status: "planned",
      note: "REST event endpoints returned 404 at integration time; RSS/XML pathway under investigation.",
      docUrl: "https://www.gdacs.org/",
    },
    {
      id: "firms",
      provider: "NASA FIRMS",
      pathway: "Active fire / thermal anomaly data",
      status: "planned",
      note: "Map key available free but attribution/licence review pending. Not integrated.",
      docUrl: "https://firms.modaps.eosdis.nasa.gov/api/map_key/",
    },
    {
      id: "copernicus",
      provider: "Copernicus EMS",
      pathway: "Satellite mapping of major disasters",
      status: "planned",
      note: "Activation-based products; licence and attribution review pending. Not integrated.",
      docUrl: "https://emergency.copernicus.eu/",
    },
  ];
}
