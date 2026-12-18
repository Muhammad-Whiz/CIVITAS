import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { redirect } from "next/navigation";
import { d1Query } from "@/lib/d1";
import { CmsPageHeader } from "@/components/cms/cms-page-header";
import { FadeIn } from "@/components/cms/cms-motion";
import { CmsSeasonalManager } from "@/components/cms/cms-seasonal-manager";

export const metadata: Metadata = { title: "Seasonal Themes & Special Days" };
export const dynamic = "force-dynamic";

type ThemeRow = {
  id: string; name: string; slug: string; description: string | null;
  occasionType: string; recurring: number;
  startMonth: number; startDay: number; endMonth: number; endDay: number;
  bannerText: string | null; greeting: string | null; illustrationUrl: string | null;
  palette: string; decorationsJson: string; isActive: number; priority: number;
};

export default async function CmsSeasonalPage() {
  const guard = await requireRole(["SUPER_ADMIN", "CONTENT_EDITOR"]);
  if (!guard.ok) redirect("/cms");

  let themes: ThemeRow[] = [];
  try {
    themes = await d1Query<ThemeRow>(
      `SELECT id, name, slug, description, occasionType, recurring, startMonth, startDay,
              endMonth, endDay, bannerText, greeting, illustrationUrl, palette,
              decorationsJson, isActive, priority
       FROM SeasonalTheme ORDER BY priority DESC, name ASC`
    );
  } catch {
    themes = [];
  }

  return (
    <div className="space-y-6">
      <CmsPageHeader
        eyebrow="Website"
        title="Seasonal Themes & Special Days"
        description="Schedule special-day experiences — Pakistan Day, Independence Day, Eid, Christmas and more. Subtle decorations only; PineHills brand colors are never changed."
      />
      <FadeIn>
        <CmsSeasonalManager initialThemes={themes} />
      </FadeIn>
    </div>
  );
}
