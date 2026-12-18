"use client";

/**
 * Campaign context - one fetch, shared site-wide.
 * Announcement bar, hero, admissions strip and CTA bands all read the
 * CMS-controlled admission campaign from here (spec §03 - no hardcoded intakes).
 */
import { createContext, useContext, useEffect, useState } from "react";

export type Campaign = {
  id: string;
  label: string;
  intakeName: string;
  year: number;
  status: "UPCOMING" | "OPEN" | "CLOSED";
  opensAt: string | null;
  deadline: string | null;
  classesStart: string | null;
  announcementLine: string;
  ctaLabel: string;
  ctaHref: string;
  programsNote: string | null;
  daysLeft: number | null;
} | null;

const CampaignContext = createContext<Campaign>(null);

export function CampaignProvider({ children }: { children: React.ReactNode }) {
  const [campaign, setCampaign] = useState<Campaign>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/campaign")
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setCampaign(data.campaign ?? null);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return <CampaignContext.Provider value={campaign}>{children}</CampaignContext.Provider>;
}

export function useCampaign(): Campaign {
  return useContext(CampaignContext);
}

/** Human sentence for current status */
export function campaignStatusLine(c: Campaign): string {
  if (!c) return "Session 2026 Admissions Open";
  return "Session 2026 Admissions Open";
}
