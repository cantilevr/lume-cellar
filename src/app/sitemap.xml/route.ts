import { connection } from "next/server";
import { listSellers, sitemapIndex } from "@/features/catalogue";

/**
 * The sitemap index, named in `robots.txt`: each seller with a published wine, absolute from
 * `SITE_URL`. Rendered on request, as the API can't be reached at build; the sellers' list is kept
 * for an hour by `listSellers`.
 */
export async function GET() {
  await connection();
  const addresses = await listSellers();
  return new Response(sitemapIndex(process.env.SITE_URL ?? "", addresses), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
