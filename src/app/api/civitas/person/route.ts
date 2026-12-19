import { NextResponse } from "next/server";

/**
 * CIVITAS person biography proxy — real encyclopaedic biography for any named
 * political figure, fetched server-side from Wikipedia's public REST APIs.
 *
 * Data honesty contract:
 *  - only returns what Wikipedia actually publishes (summary extract, short
 *    description, lead thumbnail, canonical page URL);
 *  - every response carries the source, the retrieval timestamp and a fixed
 *    confidence grade so the client can render provenance;
 *  - when no page matches, returns ok:false — the client renders "unknown",
 *    nothing is invented;
 *  - responses are cached in-memory per server instance and revalidated
 *    upstream for 24h to keep the platform fast and polite to Wikipedia.
 */

type WikiSearchHit = { id: string; key: string; title: string; matched_title?: string | null; description?: string | null };
type WikiSearchResponse = { pages?: WikiSearchHit[] };
type WikiSummary = {
  type?: string;
  title?: string;
  description?: string | null;
  extract?: string | null;
  thumbnail?: { source?: string } | null;
  originalimage?: { source?: string } | null;
  content_urls?: { desktop?: { page?: string } | null } | null;
};

type PersonBio = {
  ok: true;
  query: string;
  wikiTitle: string;
  description: string | null;
  extract: string | null;
  thumbnail: string | null;
  pageUrl: string | null;
  source: string;
  retrieved: string;
  confidence: "B";
  license: string;
};

const memCache = new Map<string, { body: PersonBio | { ok: false; reason: string }; at: number }>();
const TTL_MS = 24 * 60 * 60 * 1000;

function cleanName(raw: string): string {
  return String(raw ?? "")
    .replace(/\(.*?\)/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

async function fetchJsonSafe<T>(url: string, timeoutMs = 8000): Promise<T | null> {
  try {
    const res = await fetch(url, {
      headers: { accept: "application/json", "user-agent": "CIVITAS-platform/1.0 (public-source political intelligence platform; contact: civitas@platform-registry.example)" },
      signal: AbortSignal.timeout(timeoutMs),
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const raw = url.searchParams.get("name") ?? "";
  const name = cleanName(raw);
  if (!name || name.length < 3) {
    return NextResponse.json({ ok: false, reason: "no usable name supplied" }, { status: 400 });
  }

  const cacheKey = name.toLowerCase();
  const hit = memCache.get(cacheKey);
  if (hit && Date.now() - hit.at < TTL_MS) {
    return NextResponse.json(hit.body, { headers: { "x-civitas-cache": "memory" } });
  }

  // 1. resolve the best-matching Wikipedia article
  const search = await fetchJsonSafe<WikiSearchResponse>(
    `https://en.wikipedia.org/w/rest.php/v1/search/page?q=${encodeURIComponent(name)}&limit=5`,
  );
  const candidates = (search?.pages ?? []).slice(0, 5);
  if (candidates.length === 0) {
    const body = { ok: false, reason: `no Wikipedia article matched "${name}"` } as const;
    memCache.set(cacheKey, { body, at: Date.now() });
    return NextResponse.json(body, { headers: { "x-civitas-cache": "memory-miss" } });
  }

  // prefer an exact/startswith title match, then first candidate whose summary is a real article
  const ordered = [...candidates].sort((a, b) => {
    const na = a.title.toLowerCase() === name.toLowerCase() ? 0 : a.title.toLowerCase().startsWith(name.toLowerCase()) ? 1 : 2;
    const nb = b.title.toLowerCase() === name.toLowerCase() ? 0 : b.title.toLowerCase().startsWith(name.toLowerCase()) ? 1 : 2;
    return na - nb;
  });

  for (const c of ordered) {
    const sum = await fetchJsonSafe<WikiSummary>(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(c.title.replace(/ /g, "_"))}`,
    );
    if (!sum || !sum.extract) continue;
    if (sum.type === "disambiguation") continue; // skip disambiguation pages, keep honest
    const body: PersonBio = {
      ok: true,
      query: name,
      wikiTitle: sum.title ?? c.title,
      description: sum.description ?? null,
      extract: sum.extract,
      thumbnail: sum.thumbnail?.source ?? sum.originalimage?.source ?? null,
      pageUrl: sum.content_urls?.desktop?.page ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(c.title.replace(/ /g, "_"))}`,
      source: "Wikipedia REST summary API (public record)",
      retrieved: new Date().toISOString().slice(0, 10),
      confidence: "B",
      license: "CC BY-SA 4.0 — text; image per its Wikipedia file page",
    };
    memCache.set(cacheKey, { body, at: Date.now() });
    return NextResponse.json(body, { headers: { "x-civitas-cache": "memory-set" } });
  }

  const body = { ok: false, reason: `Wikipedia matched "${name}" but only disambiguation/empty summaries — nothing fabricated` } as const;
  memCache.set(cacheKey, { body, at: Date.now() });
  return NextResponse.json(body, { headers: { "x-civitas-cache": "memory-miss" } });
}
