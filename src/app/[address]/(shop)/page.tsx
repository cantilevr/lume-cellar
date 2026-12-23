import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import {
  afterFrom,
  Catalogue,
  contactLink,
  filtersFrom,
  listWines,
  moreWines,
  withoutAfter,
} from "@/features/catalogue";
import { alternatesOf, getSeller } from "@/features/shop";

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/[address]">): Promise<Metadata> {
  const { address } = await params;
  const later = afterFrom(await searchParams) !== undefined;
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
    ...(later && { robots: { index: false, follow: true } }),
  };
}

export default async function CataloguePage({ params, searchParams }: PageProps<"/[address]">) {
  const { address } = await params;
  const query = await searchParams;
  const filters = filtersFrom(query);
  const after = afterFrom(query);
  const language = await getLocale();

  const seller = await getSeller(address);
  if (!seller) notFound();
  const page = await listWines(address, language, filters, after);
  if (!page) notFound();
  if (page === "cursor refused" || (after && page.wines.length === 0))
    redirect(withoutAfter(address, query));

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
