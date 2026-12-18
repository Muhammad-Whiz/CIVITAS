import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Campus Life — Hostels, Library, Labs & Activities",
  description: "Experience campus life at Pine Hills INAHS Abbottabad. Separate hostels for boys and girls, modern library with e-journals, state-of-the-art skill labs, sports facilities, and a vibrant student community. A balanced environment for academic excellence and personal growth.",
  keywords: ["Pine Hills campus life", "nursing college hostel Abbottabad", "medical college library", "skill labs Pakistan", "student life healthcare education", "campus facilities Abbottabad", "separate hostels nursing college", "modern labs healthcare"],
  openGraph: {
    title: "Campus Life — Hostels, Library, Labs & Activities",
    description: "Separate hostels, modern library, skill labs, sports. A balanced campus for focus and growth.",
    url: "https://pinehills.edu.pk/campus-life",
    type: "website",
  },
  alternates: { canonical: "https://pinehills.edu.pk/campus-life" },
};

export default function CampusLifeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
