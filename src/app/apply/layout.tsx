import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Apply Online — Admissions Form 2026",
  description: "Apply online for admission to Pine Hills Institute of Nursing & Allied Health Sciences. Submit your application for BS Nursing, Post RN BSN, BS Radiology, BS Anesthesia, or BS Surgical Technology. Simple 5-step process. Last date: December 15, 2026.",
  keywords: ["apply online nursing college", "Pine Hills admission form", "online application healthcare education", "BS Nursing application 2026", "admission form Abbottabad", "apply KMU affiliated college", "online admission Pakistan", "healthcare education application"],
  openGraph: {
    title: "Apply Online — Admissions Form 2026",
    description: "Submit your application. BS Nursing, Allied Health Sciences. Last date: December 15, 2026.",
    url: "https://pinehills.edu.pk/apply",
    type: "website",
  },
  alternates: { canonical: "https://pinehills.edu.pk/apply" },
};

export default function ApplyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
