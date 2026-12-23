import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Catalogue, contactLink, filtersFrom, listWines, moreWines } from "@/features/catalogue";
import { alternatesOf, getSeller } from "@/features/shop";

export async function generateMetadata({ params }: PageProps<"/[address]">): Promise<Metadata> {
  const { address } = await params;
  const [seller, t, language] = await Promise.all([
    getSeller(address),
    getTranslations("catalogue"),
    getLocale(),
  ]);
  if (!seller) return {};

  const alternates = alternatesOf(seller, language, `/${address}`);
  return {
    title: `${seller.name} · ${t("wines")}`,
    alternates,
    openGraph: {
      type: "website",
      url: alternates.canonical,
      title: seller.name,
      description: t("ogCatalogue", { seller: seller.name }),
      ...(!seller.logoUrl && { images: [] }),
    },
  };
}

export default async function CataloguePage({ params, searchParams }: PageProps<"/[address]">) {
  const { address } = await params;
  const filters = filtersFrom(await searchParams);
  const language = await getLocale();

  const seller = await getSeller(address);
  if (!seller) notFound();
  const page = await listWines(address, language, filters);
  if (!page) notFound();

  return (
    <Catalogue
      address={address}
      seller={seller}
      contactLink={contactLink(seller)}
      filters={filters}
      page={page}
      moreWines={moreWines}
    />
  );
}
