/**
 * Seasonal Themes & Special Days engine (spec §9)
 *
 * - All scheduling uses Asia/Karachi (PKT, UTC+05:00).
 * - Recurring annual dates: month/day anchors compared in PKT.
 * - Overlapping themes: highest priority wins (unless equal → newest).
 * - The engine NEVER changes core brand colors — decorations only.
 * - Administrators manage everything from the CMS (no code deploys).
 */

export type SeasonalThemeRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  occasionType: string; // NATIONAL | RELIGIOUS | INSTITUTIONAL | SEASONAL
  recurring: number;
  startMonth: number;
  startDay: number;
  endMonth: number;
  endDay: number;
  bannerText: string | null;
  greeting: string | null;
  illustrationUrl: string | null;
  palette: string; // default | greenwhite | festive | commemorative
  decorationsJson: string;
  isActive: number;
  priority: number;
};

export type SeasonalDecoration = {
  snowfall?: boolean;
  lanterns?: boolean;
  flags?: boolean;
  lights?: boolean;
  stars?: boolean;
  moon?: boolean;
  mist?: boolean;
};

export type ActiveTheme = {
  id: string;
  name: string;
  slug: string;
  occasionType: string;
  bannerText: string | null;
  greeting: string | null;
  illustrationUrl: string | null;
  palette: string;
  decorations: SeasonalDecoration;
};

/** Current date/time in Pakistan Standard Time. */
export function pktNow(): { month: number; day: number; date: Date } {
  const now = new Date();
  // PKT = UTC+5
  const pkt = new Date(now.getTime() + 5 * 60 * 60 * 1000);
  return {
    month: pkt.getUTCMonth() + 1,
    day: pkt.getUTCDate(),
    date: now,
  };
}

/** Is (month, day) inside the recurring window [startMonth/startDay → endMonth/endDay]? Handles year-wrap (e.g. Dec 25 → Jan 1). */
function inWindow(month: number, day: number, sm: number, sd: number, em: number, ed: number): boolean {
  const v = month * 100 + day;
  const s = sm * 100 + sd;
  const e = em * 100 + ed;
  if (s <= e) return v >= s && v <= e;
  // wraps the year boundary
  return v >= s || v <= e;
}

export function computeActiveThemes(rows: SeasonalThemeRow[]): ActiveTheme[] {
  const { month, day } = pktNow();
  const active = rows
    .filter((r) => Boolean(r.isActive))
    .filter((r) => inWindow(month, day, r.startMonth, r.startDay, r.endMonth, r.endDay))
    .sort((a, b) => b.priority - a.priority);

  return active.slice(0, 2).map((r) => {
    let decorations: SeasonalDecoration = {};
    try {
      decorations = JSON.parse(r.decorationsJson || "{}") as SeasonalDecoration;
    } catch {
      decorations = {};
    }
    return {
      id: r.id,
      name: r.name,
      slug: r.slug,
      occasionType: r.occasionType,
      bannerText: r.bannerText,
      greeting: r.greeting,
      illustrationUrl: r.illustrationUrl,
      palette: r.palette,
      decorations,
    };
  });
}

/** Safe presets the CMS seeds with — factual national observances only. */
export const SEASONAL_PRESETS: Array<{
  name: string; slug: string; occasionType: string; startMonth: number; startDay: number;
  endMonth: number; endDay: number; bannerText: string; palette: string;
  decorations: SeasonalDecoration; priority: number;
}> = [
  {
    name: "Pakistan Day", slug: "pakistan-day", occasionType: "NATIONAL",
    startMonth: 3, startDay: 23, endMonth: 3, endDay: 23,
    bannerText: "Pakistan Day — 23 March", palette: "greenwhite",
    decorations: { flags: true, stars: true }, priority: 40,
  },
  {
    name: "Independence Day", slug: "independence-day", occasionType: "NATIONAL",
    startMonth: 8, startDay: 13, endMonth: 8, endDay: 15,
    bannerText: "Independence Day — 14 August", palette: "greenwhite",
    decorations: { flags: true, stars: true }, priority: 50,
  },
  {
    name: "Quaid-e-Azam Day", slug: "quaid-e-azam-day", occasionType: "NATIONAL",
    startMonth: 12, startDay: 25, endMonth: 12, endDay: 25,
    bannerText: "Quaid-e-Azam Day — 25 December", palette: "commemorative",
    decorations: { stars: true }, priority: 45,
  },
  {
    name: "Kashmir Day", slug: "kashmir-day", occasionType: "NATIONAL",
    startMonth: 2, startDay: 5, endMonth: 2, endDay: 5,
    bannerText: "Kashmir Solidarity Day — 5 February", palette: "commemorative",
    decorations: {}, priority: 40,
  },
  {
    name: "Defence Day", slug: "defence-day", occasionType: "NATIONAL",
    startMonth: 9, startDay: 6, endMonth: 9, endDay: 6,
    bannerText: "Defence Day of Pakistan — 6 September", palette: "commemorative",
    decorations: {}, priority: 40,
  },
  {
    name: "Labour Day", slug: "labour-day", occasionType: "NATIONAL",
    startMonth: 5, startDay: 1, endMonth: 5, endDay: 1,
    bannerText: "Labour Day — 1 May", palette: "default",
    decorations: {}, priority: 30,
  },
  {
    name: "Christmas", slug: "christmas", occasionType: "SEASONAL",
    startMonth: 12, startDay: 24, endMonth: 12, endDay: 26,
    bannerText: "Merry Christmas", palette: "festive",
    decorations: { snowfall: true, lights: true }, priority: 35,
  },
  {
    name: "Eid-ul-Fitr", slug: "eid-ul-fitr", occasionType: "RELIGIOUS",
    // Islamic-calendar dates shift annually — administrators set the exact
    // Gregorian window per year from official announcements, then activate.
    startMonth: 1, startDay: 1, endMonth: 1, endDay: 1,
    bannerText: "Eid Mubarak", palette: "festive",
    decorations: { lanterns: true, moon: true, stars: true }, priority: 50,
  },
  {
    name: "Eid-ul-Adha", slug: "eid-ul-adha", occasionType: "RELIGIOUS",
    startMonth: 1, startDay: 1, endMonth: 1, endDay: 1,
    bannerText: "Eid Mubarak", palette: "festive",
    decorations: { lanterns: true, moon: true, stars: true }, priority: 50,
  },
];
