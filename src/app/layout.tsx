import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { CvThemeProvider } from "@/components/civitas/shell/ThemeProvider";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CIVITAS — Northern Pakistan Intelligence Infrastructure",
  description:
    "Evidence-based regional intelligence for Khyber Pakhtunkhwa, Gilgit-Baltistan and Azad Jammu & Kashmir. Real data, real maps, verifiable sources.",
  applicationName: "CIVITAS",
  keywords: ["CIVITAS", "Northern Pakistan", "GIS", "elections", "development", "KP", "Gilgit-Baltistan", "AJK"],
};

export const viewport: Viewport = {
  themeColor: "#101216",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${archivo.variable} ${plexMono.variable} antialiased`}
      >
        <CvThemeProvider>{children}</CvThemeProvider>
      </body>
    </html>
  );
}
