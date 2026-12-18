import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Careers — Join Pine Hills INAHS Faculty & Staff",
  description: "Career opportunities at Pine Hills Institute of Nursing & Allied Health Sciences Abbottabad. Join our faculty of healthcare educators. Teaching positions in nursing, allied health sciences, anatomy, physiology, pharmacology. Purpose-driven work with competitive benefits.",
  keywords: ["Pine Hills careers", "nursing college jobs Abbottabad", "healthcare education jobs Pakistan", "faculty positions nursing", "teaching jobs allied health", "Pine Hills employment", "medical education careers KPK", "instructor positions Abbottabad"],
  openGraph: {
    title: "Careers — Join Pine Hills INAHS Faculty & Staff",
    description: "Faculty and staff opportunities. Purpose-driven work in healthcare education.",
    url: "https://pinehills.edu.pk/careers",
    type: "website",
  },
  alternates: { canonical: "https://pinehills.edu.pk/careers" },
};

export default function CareersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
