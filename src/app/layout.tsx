import type { Metadata, Viewport } from "next";
import { Manrope, Instrument_Serif, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-instrument",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CIVITAS — Northern Pakistan Intelligence Platform",
  description:
    "Evidence-based regional intelligence for Khyber Pakhtunkhwa, Gilgit-Baltistan and Azad Jammu & Kashmir. Real data, real maps, verifiable sources.",
  applicationName: "CIVITAS",
  keywords: ["CIVITAS", "Northern Pakistan", "GIS", "elections", "development", "KP", "Gilgit-Baltistan", "AJK"],
};

export const viewport: Viewport = {
  themeColor: "#0c110e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${manrope.variable} ${instrumentSerif.variable} ${plexMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
