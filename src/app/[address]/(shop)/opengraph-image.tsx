import { getSeller } from "@/features/shop";
import { previewOf, previewSize } from "@/platform/preview/preview";

export const size = previewSize;
export const contentType = "image/png";

/**
 * The catalogue's link preview: the seller's logo, on a muted background (see `patterns/search.md`).
 * A seller with no logo has none, so the catalogue names no `og:image`; this answers 404 then, as it
 * does when no seller has the address.
 */
export default async function CataloguePreview({
  params,
}: {
  params: Promise<{ address: string }>;
}) {
  const { address } = await params;
  const seller = await getSeller(address);
  if (!seller?.logoUrl) return new Response(null, { status: 404 });
  return previewOf(seller.logoUrl);
}
