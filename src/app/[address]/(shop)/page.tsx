import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Catalogue, contactLink, listWines } from "@/features/catalogue";
import { getSeller } from "@/features/shop";

export async function generateMetadata({ params }: PageProps<"/[address]">): Promise<Metadata> {
  const { address } = await params;
  const [seller, t] = await Promise.all([getSeller(address), getTranslations("catalogue")]);
  return seller ? { title: `${seller.name} · ${t("wines")}` } : {};
}

/**
 * A seller's catalogue: the seller, read once per request and shared with the layout, then their
 * first wines, in the page's language, which the seller decides.
 */
export default async function CataloguePage({ params }: PageProps<"/[address]">) {
  const { address } = await params;
  const language = await getLocale();
  const seller = await getSeller(address);
  if (!seller) notFound();
  const wines = await listWines(address, language);
  if (!wines) notFound();
  return (
    <Catalogue address={address} seller={seller} contactLink={contactLink(seller)} wines={wines} />
  );
}
