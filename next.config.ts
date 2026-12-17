import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  // ESLint runs as a separate `bun run lint` step (sandbox RAM is limited;
  // running it inside `next build` OOM-kills the build).
  eslint: { ignoreDuringBuilds: true },
  images: {
    // sharp doesn't run on Cloudflare Workers; CF edge cache handles static assets.
    // For production image optimization, use Cloudflare Images.
    unoptimized: true,
  },
  // Cache static assets at the edge for 1 year (immutable)
  async headers() {
    return [
      {
        source: "/real-assets/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/videos/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/_next/static/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
