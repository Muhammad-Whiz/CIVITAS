import type { MetadataRoute } from "next";

const SITE = "https://pinehills.edu.pk";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const routes: { path: string; freq: "daily" | "weekly" | "monthly"; priority: number }[] = [
    { path: "", freq: "weekly", priority: 1.0 },
    { path: "/about", freq: "monthly", priority: 0.9 },
    { path: "/about#leadership", freq: "monthly", priority: 0.8 },
    { path: "/about#history", freq: "monthly", priority: 0.7 },
    { path: "/academics", freq: "weekly", priority: 0.9 },
    { path: "/academics/nursing", freq: "monthly", priority: 0.9 },
    { path: "/academics/allied-health", freq: "monthly", priority: 0.9 },
    { path: "/academics/faculty", freq: "monthly", priority: 0.8 },
    { path: "/academics/bs-nursing", freq: "monthly", priority: 0.85 },
    { path: "/academics/post-rn-bsn", freq: "monthly", priority: 0.85 },
    { path: "/academics/bs-radiology", freq: "monthly", priority: 0.85 },
    { path: "/academics/bs-anesthesia", freq: "monthly", priority: 0.85 },
    { path: "/academics/bs-surgical", freq: "monthly", priority: 0.85 },
    { path: "/admissions", freq: "weekly", priority: 1.0 },
    { path: "/admissions/fee-structure", freq: "monthly", priority: 0.9 },
    { path: "/apply", freq: "weekly", priority: 0.95 },
    { path: "/campus-life", freq: "monthly", priority: 0.7 },
    { path: "/news", freq: "weekly", priority: 0.8 },
    { path: "/careers", freq: "weekly", priority: 0.7 },
    { path: "/qec", freq: "monthly", priority: 0.7 },
    { path: "/recognition", freq: "monthly", priority: 0.8 },
    { path: "/contact", freq: "monthly", priority: 0.7 },
    { path: "/welfare", freq: "monthly", priority: 0.6 },
    { path: "/portal", freq: "monthly", priority: 0.5 },
  ];

  return routes.map(({ path, freq, priority }) => ({
    url: `${SITE}${path}`,
    lastModified: now,
    changeFrequency: freq,
    priority,
  }));
}
