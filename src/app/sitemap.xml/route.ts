import { connection } from "next/server";
import { listSellers, sitemapIndex } from "@/features/catalogue";

export async function GET() {
  await connection();
  const addresses = await listSellers();

  return new Response(sitemapIndex(process.env.SITE_URL ?? "", addresses), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
