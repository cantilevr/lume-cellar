import type { MetadataRoute } from "next";

// Read on request, so `SITE_URL` is the server's, not the build's.
export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${process.env.SITE_URL ?? ""}/sitemap.xml`,
  };
}
