import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Лекции читаются с диска (src/lib/lectures.ts) — в серверную сборку их нужно положить явно.
  outputFileTracingIncludes: {
    "/[lang]/paths/*": ["./content/lectures/*.md"],
    "/[lang]/paths/*/lecture": ["./content/lectures/*.md"],
    "/[lang]/overview": ["./content/lectures/*.md"],
    "/api/search": ["./content/lectures/*.md"],
    "/[lang]/problems/*": ["./content/lectures/*.md"],
    "/[lang]/opengraph-image*": ["./assets/fonts/*.ttf"],
    "/[lang]/paths/*/lecture/opengraph-image*": ["./assets/fonts/*.ttf", "./content/lectures/*.md"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
        ],
      },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
