import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Pine Hills INAHS — History, Leadership & Vision",
  description: "Founded in 2021, Pine Hills Institute of Nursing & Allied Health Sciences Abbottabad is a KMU-affiliated, PNC-registered healthcare education institute. Meet our leadership team, explore our 40-year education legacy, and discover our mission of compassion-driven healthcare excellence.",
  keywords: ["Pine Hills INAHS history", "Pine Hills leadership Abbottabad", "healthcare education Pakistan", "nursing institute Abbottabad", "Mushtaq Ahmed Ghani", "Farzana Mushtaq", "Harmain Ghani", "KMU affiliated college history", "PNC registered institute"],
  openGraph: {
    title: "About Pine Hills INAHS — History, Leadership & Vision",
    description: "Founded in 2021. KMU-affiliated, PNC-registered healthcare education institute in Abbottabad, Pakistan.",
    url: "https://pinehills.edu.pk/about",
    type: "website",
  },
  alternates: { canonical: "https://pinehills.edu.pk/about" },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
