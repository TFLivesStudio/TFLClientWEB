import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  // Workers serves the existing optimized local WebP/PNG files directly.
  ...(process.env.TFL_CLOUDFLARE === "1" ? { images: { unoptimized: true } } : {}),
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};
export default config;
