import type { MetadataRoute } from "next";

export const dynamic = "force-static";
const BASE = "https://humaneos.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "",
    "/platform",
    "/manifesto",
    "/security",
    "/pricing",
    // product modules
    "/field",
    "/id",
    "/supply",
    "/grants",
    "/ledger",
    "/pulse",
    // audience pages
    "/for/un-agencies",
    "/for/international-ngos",
    "/for/grassroots",
    "/for/donors",
    // application surfaces
    "/app",
    "/demo",
    "/protocol",
    "/developers",
    // program
    "/roadmap",
    "/access",
    "/contact",
  ];
  return routes.map((r) => ({ url: BASE + r, lastModified: new Date("2026-11-16") }));
}
