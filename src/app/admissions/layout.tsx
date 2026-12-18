import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admissions 2026 — Apply Online Abbottabad",
  description: "Admissions open for Session 2026 at Pine Hills INAHS. Apply online for BS Nursing, Post RN BSN, BS Radiology, BS Anesthesia, BS Surgical Technology. Last admission date: December 15, 2026. Limited seats. KMU-affiliated, PNC-registered. Five-step merit-based admission process.",
  keywords: ["admissions open 2026 Pakistan", "nursing admission Abbottabad", "apply online nursing college", "BS Nursing admission 2026", "allied health admission Pakistan", "Pine Hills admission process", "KMU admission portal", "healthcare education admission", "merit-based admission Abbottabad", "December 15 admission deadline"],
  openGraph: {
    title: "Admissions 2026 — Apply Online",
    description: "Admissions open. BS Nursing, Allied Health Sciences. Last date: December 15, 2026. Apply now.",
    url: "https://pinehills.edu.pk/admissions",
    type: "website",
  },
  alternates: { canonical: "https://pinehills.edu.pk/admissions" },
};

export default function AdmissionsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
