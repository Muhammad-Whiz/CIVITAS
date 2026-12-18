import type { Metadata } from "next";
import { Playfair_Display } from "next/font/google";
import { CrestSealBand } from "@/components/site/crest-seal-band";
import { WelfareDirectory } from "@/components/site/welfare-directory";
import { WelfareHero } from "@/components/site/welfare-hero";

/* Playfair Display — elegant serif for the signature headline. Loaded only
   on this page; the CSS variable it sets is consumed by WelfareHero's
   [font-family:var(--font-playfair)] headline. */
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: { absolute: "Student Welfare Hub — PineHills INAHS" },
  description:
    "Curated welfare and learning resources for Pine Hills INAHS students — free textbooks, medical references, humanitarian organisations and career pathways, selected for real usefulness.",
  keywords: [
    "student welfare",
    "nursing student resources",
    "free medical textbooks",
    "Pine Hills INAHS welfare hub",
    "Khan Academy health",
    "PubMed nursing research",
    "Pakistan student volunteering",
  ],
  alternates: { canonical: "/welfare" },
  openGraph: {
    title: "Student Welfare Hub — PineHills INAHS",
    description:
      "Curated resources our students actually use — free textbooks, medical references, humanitarian organisations and career pathways, selected by PineHills.",
    url: "/welfare",
    siteName: "Pine Hills INAHS",
    type: "website",
    locale: "en_PK",
  },
  twitter: {
    card: "summary",
    title: "Student Welfare Hub — PineHills INAHS",
    description: "Curated resources our students actually use — selected by PineHills.",
  },
};

/**
 * /welfare — the signature page. The root layout already provides
 * <SiteHeader>, <main> and <SiteFooter>, so this page renders sections only.
 */
export default function WelfarePage() {
  return (
    <div className={playfair.variable}>
      <WelfareHero />
      <WelfareDirectory />
      {/* Signature seal band — the welfare crest identity (logo 3: ivory) */}
      <CrestSealBand
        crest="ivory"
        silk="jade"
        kicker="LEARN · GROW · SERVE"
        title={<>Welfare that opens{" "}<span>doors.</span></>}
        body="Curated by the Founder's Network: free textbooks, medical references, humanitarian pathways and career resources our students actually use — free, forever."
        sealText="STUDENT WELFARE · FOUNDER'S NETWORK · "
        cta={{ label: "Browse the directory", href: "#welfare-directory" }}
      />
    </div>
  );
}
