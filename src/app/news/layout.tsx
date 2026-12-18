import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "News & Updates — Abbottabad",
  description: "Latest news, announcements, and updates from Pine Hills Institute of Nursing & Allied Health Sciences. Admission alerts, merit lists, campus events, healthcare education insights, and community stories from Abbottabad, Pakistan.",
  keywords: ["Pine Hills news", "nursing college news Abbottabad", "healthcare education updates Pakistan", "admission alerts 2026", "merit list announcements", "campus events Pine Hills", "medical education news KPK", "Pine Hills announcements"],
  openGraph: {
    title: "News & Updates — Abbottabad",
    description: "Latest news, admission alerts, merit lists, and campus events.",
    url: "https://pinehills.edu.pk/news",
    type: "website",
  },
  alternates: { canonical: "https://pinehills.edu.pk/news" },
};

export default function NewsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
