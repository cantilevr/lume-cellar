import { getSeller } from "@/features/shop";
import { previewOf, previewSize } from "@/platform/preview/preview";

export const size = previewSize;
export const contentType = "image/png";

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
