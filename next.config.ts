/*
 * AtomGlide Labs® 2025-2026 All Rights Reserved.
 * File: next.config.ts
 * Project: AtomGlide.com
 * Engine: Powered by AtomGlide APi Celton
 */

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
  compress: true,
  turbopack: {},
  images: {
    formats: ["image/avif", "image/webp"],
  },
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
  experimental: {
    optimizePackageImports: [
      "@mui/material",
      "@mui/icons-material",
      "@phosphor-icons/react",
      "framer-motion",
    ],
    // Убираем лимиты прокси Next.js для работы с большими файлами
    proxyClientMaxBodySize: "150mb",
    serverActions: {
      bodySizeLimit: "150mb",
    },
    proxyTimeout: 120000,
  },
  async rewrites() {
    const apiServerUrl =
      process.env.ATOMGLIDE_API_URL || "https://atomglide.of.by";

    return [
      { source: "/api/:path*", destination: `${apiServerUrl}/api/:path*` },
      { source: "/storage/:path*", destination: `${apiServerUrl}/storage/:path*` },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/card-bg/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/bot-promo/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
