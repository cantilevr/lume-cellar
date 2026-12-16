import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/app/i18n.ts");

const config: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  images: {
    remotePatterns: [new URL("https://files.lumeserve.com/**")],
    // One format, since Cloudflare's cache doesn't vary by Accept (see patterns/rendering.md).
    formats: ["image/webp"],
    // 30 days, as Cloudflare's cache rule for /_next/image keeps them; a replaced photo has a new key.
    minimumCacheTTL: 2_592_000,
  },
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        {
          key: "Permissions-Policy",
          value: "camera=(), microphone=(), geolocation=(), payment=()",
        },
      ],
    },
  ],
};

export default withNextIntl(config);
