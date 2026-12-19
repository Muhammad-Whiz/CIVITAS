import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const instrument = localFont({
  src: [{ path: "../fonts/instrument-serif-400-normal.woff2", weight: "400", style: "normal" }],
  variable: "--font-instrument", display: "swap", fallback: ["Georgia", "serif"],
});
const manrope = localFont({
  src: [{ path: "../fonts/manrope-200-800-normal.woff2", weight: "200 800", style: "normal" }],
  variable: "--font-manrope", display: "swap", fallback: ["system-ui", "sans-serif"],
});
const plex = localFont({
  src: [{ path: "../fonts/ibm-plex-mono-400-normal.woff2", weight: "400", style: "normal" }],
  variable: "--font-plex", display: "swap", fallback: ["ui-monospace", "monospace"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://humaneos.vercel.app"),
  title: { default: "Humanity OS — Research & Development", template: "%s — Humanity OS" },
  description:
    "HUMANITY OS — RESEARCH & DEVELOPMENT · COMING SOON · Building a unified, field-first humanitarian operating system: field data, beneficiary identity, protection, grants, finance, supply, MEAL and disaster intelligence on one offline-first, data-sovereign spine. Nothing is live yet; no capability is claimed as shipped.",
  keywords: ["Humanity OS", "humanitarian technology", "NGO software", "offline-first", "data sovereignty"],
  authors: [{ name: "MuhammadWhiz" }],
  openGraph: {
    title: "Humanity OS — Research & Development",
    description: "Building a unified, field-first humanitarian operating system. Honest status: research & development, coming soon.",
    url: "https://humaneos.vercel.app",
    siteName: "Humanity OS",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0e1a14", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${instrument.variable} ${manrope.variable} ${plex.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
