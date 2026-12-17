import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { alternatesOf, getSeller, sellerPath } from "@/features/shop";
import { askLink, fullNameOf, getWine, previewDescriptionOf, WinePage } from "@/features/wine";

/**
 * The wine's title, once the seller is known, as the page reads them: both shared with it; and its
 * canonical address and alternates, with the wine's id as the API answers it: an id typed in
 * uppercase opens the same wine, and names the lowercase address as canonical. Its link preview's
 * tags: the wine's full name, its region and cheapest format, and the canonical address; and, with
 * neither a photo nor the seller's logo, no image, which leaves out the segment's `opengraph-image`.
 */
export async function generateMetadata({
  params,
}: PageProps<"/[address]/[wineId]">): Promise<Metadata> {
  const { address, wineId } = await params;
  const language = await getLocale();
  const seller = await getSeller(address);
  if (!seller) return {};
  const wine = await getWine(address, wineId, language);
  if (!wine) return {};
  const alternates = alternatesOf(seller, language, `/${address}/${wine.id}`);
  return {
    title: `${fullNameOf(wine)} · ${seller.name}`,
    alternates,
    openGraph: {
      type: "website",
      url: alternates.canonical,
      title: fullNameOf(wine),
      description: await previewDescriptionOf(wine, language),
      ...(!wine.photoUrl && !seller.logoUrl && { images: [] }),
    },
  };
}

/**
 * A seller's wine: the seller, read once per request and shared with the layout, then the wine, in
 * the page's language, which the seller decides.
 */
export default async function WineRoute({ params }: PageProps<"/[address]/[wineId]">) {
  const { address, wineId } = await params;
  const language = await getLocale();
  const seller = await getSeller(address);
  if (!seller) notFound();
  const wine = await getWine(address, wineId, language);
  if (!wine) notFound();
  return (
    <WinePage
      wine={wine}
      catalogueHref={sellerPath(seller, language, `/${address}`)}
      askLink={askLink(seller, wine)}
    />
  );
}
