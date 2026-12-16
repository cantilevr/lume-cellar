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

/** A seller's catalogue: the seller, shared with the layout, and their first wines, together. */
export default async function CataloguePage({ params }: PageProps<"/[address]">) {
  const { address } = await params;
  const language = await getLocale();
  const [seller, wines] = await Promise.all([getSeller(address), listWines(address, language)]);
  if (!seller || !wines) notFound();
  return <Catalogue seller={seller} contactLink={contactLink(seller)} wines={wines} />;
}
