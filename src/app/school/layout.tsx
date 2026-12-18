import type { Metadata, Viewport } from "next";
import { Playfair_Display, Jost } from "next/font/google";
import { SchoolHeader } from "@/components/school/school-header";
import { SchoolFooter } from "@/components/school/school-footer";

/**
 * Pine Hills School & College - separate site chrome.
 * Served at school.pinehills.edu.pk/* (rewritten to /school/* by middleware).
 *
 * Premium Gucci / LV / Nike-tier aesthetic:
 * - Playfair Display (serif headlines) - closest free font to Gucci/LV serif.
 * - Jost (geometric sans for labels) - closest free font to Nike's Futura.
 * - Inter (body) - already loaded globally by the parent layout.
 *
 * A `data-school-root` attribute on the wrapper activates the school CSS
 * tokens (obsidian + ivory + muted antique gold) and suppresses the parent
 * INAHS site chrome via the `:has()` rules in globals.css.
 */

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  preload: false,
});

const SCHOOL_URL = "https://school.pinehills.edu.pk";

export const metadata: Metadata = {
  metadataBase: new URL(SCHOOL_URL),
  title: {
    default: "Pine Hills School & College - Excellence from Grade 6 to FSc",
    template: "%s · Pine Hills School & College",
  },
  description:
    "Pine Hills School & College, Abbottabad. A premier school from Grade 6 through FSc Pre-Medical - Middle School, Secondary (Matric), and Higher Secondary Pre-Medical. Admissions open for 2026.",
  keywords: [
    "Pine Hills School Abbottabad",
    "FSc Pre-Medical Abbottabad",
    "Best school in Abbottabad",
    "Middle School Pakistan",
    "Matriculation school Abbottabad",
    "MDCAT preparation Abbottabad",
    "Pre-Medical FSc college",
    "BISE Abbottabad school",
  ],
  authors: [{ name: "Pine Hills School & College" }],
  icons: {
    icon: "/real-assets/logo.png",
    apple: "/real-assets/logo.png",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: "Pine Hills School & College - Excellence in Education",
    description:
      "A premier school in Abbottabad offering Grade 6 through FSc Pre-Medical. Admissions open for 2026.",
    url: SCHOOL_URL,
    siteName: "Pine Hills School & College",
    type: "website",
    images: [{ url: "/real-assets/school/campus-hero.jpg", width: 1600, height: 900 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pine Hills School & College",
    description:
      "Excellence in education from Grade 6 to FSc Pre-Medical. Abbottabad, Pakistan.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8F6F0" },
    { media: "(prefers-color-scheme: dark)", color: "#0A0A0A" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function SchoolLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      data-school-root
      className={`${playfair.variable} ${jost.variable} relative flex min-h-screen flex-col bg-[var(--school-ivory)] text-[var(--school-text)] antialiased`}
    >
      <SchoolHeader />
      <main className="flex-1">{children}</main>
      <SchoolFooter />
    </div>
  );
}
