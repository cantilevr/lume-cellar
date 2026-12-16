import { connection } from "next/server";
import { listWineIds, sellerSitemap } from "@/features/catalogue";
import { getSeller } from "@/features/shop";

/**
 * A seller's sitemap: their catalogue and every published wine, absolute from `SITE_URL`, read on
 * each request, as pages are, never at build; 404 when no seller has the address.
 */
export async function GET(_request: Request, { params }: RouteContext<"/[address]/sitemap.xml">) {
  await connection();
  const { address } = await params;
  const seller = await getSeller(address);
  if (!seller) return new Response(null, { status: 404 });
  const wineIds = await listWineIds(address);
  return new Response(sellerSitemap(process.env.SITE_URL ?? "", address, seller, wineIds), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
