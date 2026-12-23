import { getSeller, mainLanguageOf } from "@/features/shop";
import { getWine } from "@/features/wine";
import { previewOf, previewSize } from "@/platform/preview/preview";

export const size = previewSize;
export const contentType = "image/png";

export default async function WinePreview({
  params,
}: {
  params: Promise<{ address: string; wineId: string }>;
}) {
  const { address, wineId } = await params;
  const seller = await getSeller(address);
  if (!seller) return new Response(null, { status: 404 });
  // The photo is the same in every language.
  const wine = await getWine(address, wineId, mainLanguageOf(seller));
  const image = wine && (wine.photoUrl ?? seller.logoUrl);
  if (!image) return new Response(null, { status: 404 });

  return previewOf(image);
}
