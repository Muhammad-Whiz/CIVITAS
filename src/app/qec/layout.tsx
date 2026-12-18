import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Quality Enhancement Cell (QEC) — Pine Hills INAHS",
  description: "The Quality Enhancement Cell at Pine Hills INAHS ensures academic excellence through continuous quality improvement. Established under the Quality Assurance Agency of KMU and HEC Pakistan. Quality audits, program evaluations, and stakeholder feedback systems.",
  keywords: ["QEC Pine Hills", "quality enhancement cell Pakistan", "quality assurance healthcare education", "KMU quality assurance", "HEC quality enhancement", "academic quality Abbottabad", "quality audit nursing college", "continuous quality improvement education"],
  openGraph: {
    title: "Quality Enhancement Cell (QEC) — Pine Hills INAHS",
    description: "Academic excellence through continuous quality improvement. Under KMU and HEC.",
    url: "https://pinehills.edu.pk/qec",
    type: "website",
  },
  alternates: { canonical: "https://pinehills.edu.pk/qec" },
};

export default function QecLayout({ children }: { children: React.ReactNode }) {
  return children;
}
