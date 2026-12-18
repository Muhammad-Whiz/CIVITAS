import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fee Structure 2026 — Tuition & Fees",
  description: "Complete fee structure for all programs at Pine Hills INAHS Abbottabad. BS Nursing Rs 1,204,000, Post RN Rs 319,000, Radiology/Anesthesia/Surgical Rs 565,000. Scholarships available. Transparent, KMU-regulated fee structure with no hidden charges.",
  keywords: ["Pine Hills fee structure", "nursing college fees Pakistan", "BS Nursing tuition fees", "allied health sciences fees", "Post RN BSN fees", "BS Radiology fees", "BS Anesthesia fees", "BS Surgical Technology fees", "healthcare education cost Pakistan", "scholarships nursing Abbottabad"],
  openGraph: {
    title: "Fee Structure 2026 — Tuition & Fees",
    description: "Complete fee breakdown for all programs. BS Nursing, Allied Health Sciences. Scholarships available.",
    url: "https://pinehills.edu.pk/admissions/fee-structure",
    type: "website",
  },
  alternates: { canonical: "https://pinehills.edu.pk/admissions/fee-structure" },
};

export default function FeeStructureLayout({ children }: { children: React.ReactNode }) {
  return children;
}
