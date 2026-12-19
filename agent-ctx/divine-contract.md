# DIVINE Feature Suite — Contract (Task cycle 2026-12-18)

This document is the single source of truth for the DIVINE intelligence suite built this cycle.
All data files live in `public/data/` and are plain JSON served statically.

## Data files and schemas

### 1. research_eras.json — Head of Political Research (1998–2026)
```ts
{
  meta: { title, updated, protocol, eraCount, eventCount },
  eras: [{ id: string, label: string, from: string, to: string, summary: string }],
  events: [{
    id: string,              // kebab-case unique
    date: string,            // "YYYY-MM-DD" or "YYYY-MM" (null allowed)
    title: string,
    province: "KP" | "GB" | "AJK" | "FEDERAL",
    category: "election" | "government" | "conflict" | "development" | "reform" | "external",
    description: string,     // 2-3 sentences, factual
    sources: string[],       // URLs or "Source name, date"
    sourceCount: number,
    confidence: "high" | "medium",
    retrieved: string        // "2026-12-18"
  }]
}
```

### 2. political_figures.json — Figures Registry
```ts
{
  meta: { title, updated, privacyNote, figureCount },
  figures: [{
    id: string, name: string, party: string,
    province: "KP" | "GB" | "AJK" | "FEDERAL",
    roles: [{ role: string, from: string, to: string | null }],
    publicTimeline: [{ date: string, event: string, source: string }],
    sourceCount: number, sources: string[],
    confidence: "high" | "medium",
    retrieved: string,
    profileNote: string,     // public-record summary, 1-2 sentences
    notes: string | null
  }]
}
```

### 3. district_dossiers.json — District intelligence
```ts
{
  meta: { title, updated, note, districtCount },
  districts: [{
    district: string,        // must match a district name used in public/data/geo/northern_districts.geojson properties
    province: "KP" | "GB" | "AJK",
    whoRules: { party: string, basis: string } | null,
    keyFigures: [{ name: string, role: string }],
    problems: [{ id: string, title: string, detail: string | null, sources: string[] }],
    winStrategy: [{ id: string, title: string, why: string, actions: string[] }],
    confidence: "high" | "medium"
  }]
}
```

### 4. employment.json — Employment Observatory
```ts
{
  meta: { title, updated, counterDisclaimer, modelFormula, statCount, planCount },
  officialStats: [{
    id: string, indicator: string, value: number | null, unit: string,
    scope: string,           // "Pakistan" | "KP" | "GB" | "AJK"
    year: string | null,
    source: string, retrieved: string, confidence: "high" | "medium"
  }],
  plans: [{
    id: string, title: string, problem: string, actions: string[],
    expectedImpact: string,  // qualitative, no invented numbers
    horizon: string, evidenceBasis: string[]
  }]
}
```

### 5. forecast.json — Next-Government Forecast Engine
```ts
{
  meta: { title, updated, methodology, disclaimer, confidence: "model" },
  regions: {
    kp: { label, forecast: ForecastRow[] },
    gb: { label, forecast: ForecastRow[] },
    ajk: { label, forecast: ForecastRow[] }
  }
}
type ForecastRow = { party: string, probability: number, // 0-1, sum to ~1.0 per region
  drivers: string[], basis: string }
```

### 6. illicit_watch.json — Illicit Economy Watch
```ts
{
  meta: { title, updated, note, incidentCount },
  incidents: [{
    id: string, date: string | null,
    type: "timber" | "fuel" | "narcotics" | "commodity" | "arms" | "border" | "other",
    location: string | null, province: "KP" | "GB" | "AJK" | null,
    detail: string, sources: string[], confidence: "high" | "medium", retrieved: string
  }]
}
```

## Hard rules
1. NEVER fabricate. Unknown -> null. Every fact carries sources + retrieved date.
2. Data consistency: existing platform data already establishes (verified 17-18 Dec 2026): KP under Governor's Rule since 11 Oct 2026; GB PPP govt CM Amjad Hussain since Jul 2026 (7 Jun 2026 election PPP 15/33); AJK PML(N) 31/53 after Jul-Aug 2026 election with PTI boycott. New data must not contradict these; contradictions go to meta.consistencyNotes.
3. Privacy: figures registry is public-record only. No private data, no vehicle tracking of individuals, no photographs.
4. Analysis (winStrategy, forecast, plans) is clearly labelled analysis, separate from sourced fact.
