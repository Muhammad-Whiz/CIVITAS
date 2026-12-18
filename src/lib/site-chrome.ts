/**
 * Site chrome — CMS-managed homepage sections and navigation.
 *
 * Architecture (additive-safe):
 *  - Built-in defaults live HERE (single source of truth in code).
 *  - The HomepageSection / NavItem tables store CMS overrides; on first
 *    read the defaults are self-seeded (INSERT OR IGNORE) so the CMS
 *    editor always has rows to manage, in production and locally.
 *  - Every reader falls back to the built-in defaults when the DB is
 *    unavailable or empty — a broken/deployed-empty table can never
 *    change what the public site renders.
 */

import { d1Query, d1Exec, genId } from "@/lib/d1";
import { unstable_cache } from "next/cache";

/* ------------------------------------------------------------------ */
/* Homepage sections                                                    */
/* ------------------------------------------------------------------ */

export const DEFAULT_HOMEPAGE_SECTIONS: { key: string; label: string }[] = [
  { key: "HERO", label: "Hero banner" },
  { key: "TRUST_MARQUEE", label: "Trust marquee (affiliations strip)" },
  { key: "FEATURE_BANNER", label: "Feature banner (admissions highlight)" },
  { key: "INTRO", label: "Intro & admissions pill" },
  { key: "LEADERSHIP", label: "Leadership" },
  { key: "PROGRAMS", label: "Programmes" },
  { key: "WHY", label: "Why Pine Hills" },
  { key: "RECOGNITION", label: "Recognition & affiliations" },
  { key: "CLINICAL", label: "Clinical partners" },
  { key: "CAMPUS_TEASER", label: "Campus life teaser" },
  { key: "NEWS", label: "News & journal" },
  { key: "CTA_BAND", label: "Apply call-to-action band" },
];

export type HomepageSectionOverride = {
  key: string;
  label: string;
  sortOrder: number;
  isVisible: boolean;
};

export type HomepageOverrides = {
  /** key -> render order (ascending). Absent keys keep default order. */
  order: Record<string, number>;
  /** keys hidden in the CMS */
  hidden: string[];
};

/** Rows for the CMS editor (all known sections, CMS order). */
export async function listHomepageSections(): Promise<HomepageSectionOverride[]> {
  const defaults = DEFAULT_HOMEPAGE_SECTIONS;
  const rows = await d1Query<{
    key: string;
    label: string;
    sortOrder: number;
    isVisible: number | boolean;
  }>(`SELECT key, label, sortOrder, isVisible FROM HomepageSection ORDER BY sortOrder ASC`);

  if (rows.length === 0) {
    await seedHomepageDefaults();
    return defaults.map((d, i) => ({
      key: d.key,
      label: d.label,
      sortOrder: (i + 1) * 10,
      isVisible: true,
    }));
  }

  // Merge: known defaults + any extra keys the CMS added later.
  const map = new Map(rows.map((r) => [r.key, r]));
  const out: HomepageSectionOverride[] = [];
  for (const d of defaults) {
    const r = map.get(d.key);
    out.push({
      key: d.key,
      label: r?.label ?? d.label,
      sortOrder: r ? Number(r.sortOrder) : (out.length + 1) * 10,
      isVisible: r ? (r.isVisible === 1 || r.isVisible === true) : true,
    });
    map.delete(d.key);
  }
  for (const [key, r] of map) {
    out.push({
      key,
      label: r.label,
      sortOrder: Number(r.sortOrder),
      isVisible: r.isVisible === 1 || r.isVisible === true,
    });
  }
  return out.sort((a, b) => a.sortOrder - b.sortOrder);
}

/** Overrides consumed by the homepage renderer. Never throws. */
export async function getHomepageOverrides(): Promise<HomepageOverrides> {
  try {
    const rows = await listHomepageSections();
    const order: Record<string, number> = {};
    const hidden: string[] = [];
    rows.forEach((r, i) => {
      order[r.key] = i + 1;
      if (!r.isVisible) hidden.push(r.key);
    });
    return { order, hidden };
  } catch {
    return { order: {}, hidden: [] };
  }
}

async function seedHomepageDefaults(): Promise<void> {
  const defaults = DEFAULT_HOMEPAGE_SECTIONS;
  for (let i = 0; i < defaults.length; i++) {
    await d1Exec(
      `INSERT OR IGNORE INTO HomepageSection (id, key, label, sortOrder, isVisible, updatedAt)
       VALUES (?, ?, ?, ?, 1, CURRENT_TIMESTAMP)`,
      genId("hs_"),
      defaults[i].key,
      defaults[i].label,
      (i + 1) * 10,
    );
  }
}

/* ------------------------------------------------------------------ */
/* Navigation                                                           */
/* ------------------------------------------------------------------ */

/** Top-level header menus (labels must match NAV labels in content.ts). */
export const DEFAULT_HEADER_MENUS = [
  "Institution",
  "Academics",
  "Experience",
  "Discover",
  "Welfare",
  "Admissions",
] as const;

export type HeaderNavOverride = {
  /** header menus hidden in the CMS (by label) */
  hidden: string[];
  /** visible labels in CMS-defined order; menus not listed keep default order */
  order: string[];
};

export type FooterCustomLink = { label: string; href: string };

export type NavigationData = {
  header: HeaderNavOverride;
  footerLinks: FooterCustomLink[];
};

/** Full nav picture for the CMS editor. */
export async function listNavItems(): Promise<{
  header: { label: string; isVisible: boolean; sortOrder: number }[];
  footer: { id: string; label: string; href: string; isVisible: boolean; sortOrder: number }[];
}> {
  const headerRows = await d1Query<{ label: string; isVisible: number | boolean; sortOrder: number }>(
    `SELECT label, isVisible, sortOrder FROM NavItem WHERE location = 'HEADER' ORDER BY sortOrder ASC`,
  );
  const footerRows = await d1Query<{
    id: string;
    label: string;
    href: string;
    isVisible: number | boolean;
    sortOrder: number;
  }>(
    `SELECT id, label, href, isVisible, sortOrder FROM NavItem WHERE location = 'FOOTER' ORDER BY sortOrder ASC`,
  );

  if (headerRows.length === 0) {
    await seedNavDefaults();
    headerRows.push(
      ...DEFAULT_HEADER_MENUS.map((label, i) => ({
        label,
        isVisible: 1 as number | boolean,
        sortOrder: (i + 1) * 10,
      })),
    );
  }

  return {
    header: headerRows.map((r) => ({
      label: r.label,
      isVisible: r.isVisible === 1 || r.isVisible === true,
      sortOrder: Number(r.sortOrder),
    })),
    footer: footerRows
      .filter((r) => r.isVisible === 1 || r.isVisible === true)
      .map((r) => ({ id: r.id, label: r.label, href: r.href, isVisible: true, sortOrder: Number(r.sortOrder) })),
  };
}

/** Overrides for the public header/footer. Never throws. */
export async function getNavigationOverrides(): Promise<NavigationData> {
  try {
    const data = await listNavItems();
    const hidden = data.header.filter((h) => !h.isVisible).map((h) => h.label);
    const order = data.header.filter((h) => h.isVisible).map((h) => h.label);
    return {
      header: { hidden, order },
      footerLinks: data.footer.map((f) => ({ label: f.label, href: f.href })),
    };
  } catch {
    return { header: { hidden: [], order: [] }, footerLinks: [] };
  }
}

async function seedNavDefaults(): Promise<void> {
  for (let i = 0; i < DEFAULT_HEADER_MENUS.length; i++) {
    await d1Exec(
      `INSERT OR IGNORE INTO NavItem (id, label, href, location, sortOrder, isVisible, updatedAt)
       VALUES (?, ?, ?, 'HEADER', ?, 1, CURRENT_TIMESTAMP)`,
      genId("nv_"),
      DEFAULT_HEADER_MENUS[i],
      "#",
      (i + 1) * 10,
    );
  }
}

/* ------------------------------------------------------------------ */
/* Cached readers for the PUBLIC site                                   */
/* Tagged "site-chrome" — the CMS API routes revalidateTag it after     */
/* every mutation so edits appear within seconds, while public pages    */
/* stay statically rendered between edits.                              */
/* ------------------------------------------------------------------ */

export const getHomepageOverridesCached = unstable_cache(
  getHomepageOverrides,
  ["site-chrome-homepage-v1"],
  { revalidate: 300, tags: ["site-chrome"] },
);

export const getNavigationOverridesCached = unstable_cache(
  getNavigationOverrides,
  ["site-chrome-navigation-v1"],
  { revalidate: 300, tags: ["site-chrome"] },
);
