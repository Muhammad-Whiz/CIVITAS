import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Academics — BS Nursing & Allied Health Sciences Programs",
  description: "Explore eight KMU-affiliated programs at Pine Hills INAHS: BS Nursing, Post RN BSN, BS Radiology Technology, BS Anesthesia Technology, BS Surgical Technology. Four-year degrees with clinical training at Ayub Medical Complex and DHQ Abbottabad. Admissions open for 2026.",
  keywords: ["BS Nursing Abbottabad", "Post RN BSN Pakistan", "BS Radiology Technology", "BS Anesthesia Technology", "BS Surgical Technology", "allied health sciences programs", "KMU affiliated programs", "nursing degree Pakistan", "healthcare education Abbottabad", "clinical training Pakistan"],
  openGraph: {
    title: "Academics — BS Nursing & Allied Health Sciences Programs",
    description: "Eight KMU-affiliated programs. BS Nursing, Post RN BSN, Radiology, Anesthesia, Surgical Technology. Admissions open 2026.",
    url: "https://pinehills.edu.pk/academics",
    type: "website",
  },
  alternates: { canonical: "https://pinehills.edu.pk/academics" },
};

export default function AcademicsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
