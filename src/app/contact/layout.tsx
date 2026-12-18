import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us — Abbottabad",
  description: "Contact Pine Hills Institute of Nursing & Allied Health Sciences Abbottabad. Phone: 0992-390409. Email: pinehillsahs@gmail.com. Address: Pine Hills Kalapul, Murree Rd, Abbottabad, KPK 22010, Pakistan. Admissions inquiries, campus visits, and general questions welcome.",
  keywords: ["contact Pine Hills INAHS", "nursing college Abbottabad contact", "Pine Hills phone number", "healthcare education inquiries Pakistan", "admissions contact Abbottabad", "Pine Hills address", "medical institute contact KPK", "Pine Hills email"],
  openGraph: {
    title: "Contact Us — Abbottabad",
    description: "Phone: 0992-390409. Email: pinehillsahs@gmail.com. Abbottabad, KPK, Pakistan.",
    url: "https://pinehills.edu.pk/contact",
    type: "website",
  },
  alternates: { canonical: "https://pinehills.edu.pk/contact" },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
