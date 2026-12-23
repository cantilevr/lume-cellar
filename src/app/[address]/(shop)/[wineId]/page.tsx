import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { addToCart, getFullCart } from "@/features/cart";
import { alternatesOf, getSeller, mainLanguageOf, sellerPath } from "@/features/shop";
import { askLink, fullNameOf, getWine, previewDescriptionOf, WinePage } from "@/features/wine";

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

export default async function WineRoute({ params }: PageProps<"/[address]/[wineId]">) {
  const { address, wineId } = await params;
  const language = await getLocale();
  const seller = await getSeller(address);
  if (!seller) notFound();
  // "Ask on WhatsApp" is written to the seller, so the wine it names is read in their language.
  const sellersLanguage = mainLanguageOf(seller);
  const pagesWine = getWine(address, wineId, language);
  const [wine, sellersWine] = await Promise.all([
    pagesWine,
    !seller.whatsapp || language === sellersLanguage
      ? pagesWine
      : getWine(address, wineId, sellersLanguage),
  ]);
  if (!wine || !sellersWine) notFound();

  return (
    <WinePage
      wine={wine}
      catalogueHref={sellerPath(seller, language, `/${address}`)}
      askLink={askLink(seller, sellersWine)}
      addToCart={seller.whatsapp ? addToCart.bind(null, address) : undefined}
      fullCart={seller.whatsapp ? await getFullCart(address, language) : undefined}
    />
  );
}
