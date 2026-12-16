import { getSeller, mainLanguageOf } from "@/features/shop";
import { getWine } from "@/features/wine";
import { previewOf, previewSize } from "@/platform/preview/preview";

export const size = previewSize;
export const contentType = "image/png";

/**
 * A wine's link preview: its photo, or the seller's logo without one, on a muted background (see
 * `patterns/search.md`). A wine with neither has none, so its page names no `og:image`; this
 * answers 404 then, and when no seller has the address or the wine isn't published. The photo is
 * the same in every language, so the wine is read in the seller's main one.
 */
export default async function WinePreview({
  params,
}: {
  params: Promise<{ address: string; wineId: string }>;
}) {
  const { address, wineId } = await params;
  const seller = await getSeller(address);
  if (!seller) return new Response(null, { status: 404 });
  const wine = await getWine(address, wineId, mainLanguageOf(seller));
  const image = wine && (wine.photoUrl ?? seller.logoUrl);
  if (!image) return new Response(null, { status: 404 });
  return previewOf(image);
}
