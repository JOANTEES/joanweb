import type { NextConfig } from "next";

const API_PROXY_TARGET =
  process.env.API_PROXY_TARGET || "https://web.joantee.com/api";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    qualities: [60, 65, 70, 75, 85],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "web.joantee.com",
      },
      {
        protocol: "https",
        hostname: "**.joantee.com",
      },
      {
        protocol: "https",
        hostname: "**.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "**.cloudinary.com",
      },
      // Photos uploaded in the admin Site Editor (Supabase Storage).
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  poweredByHeader: false,
  compress: true,
  experimental: {
    // Tree-shake icon/animation barrels so only used pieces ship to the browser.
    optimizePackageImports: ["lucide-react", "react-icons", "motion"],
  },
  // Let browsers cache static images instead of re-checking on every visit.
  async headers() {
    return [
      {
        source: "/:all*(webp|png|jpg|jpeg|svg|ico)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
  // Proxy API through Next to avoid browser CORS NetworkErrors in local/prod
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${API_PROXY_TARGET}/:path*`,
      },
    ];
  },
};

export default nextConfig;
