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

/**
 * The title; the canonical address and its alternates, the catalogue's own, without the filters or
 * the cursor, so neither a filtered view nor a later page is indexed as a page of its own; and on a
 * later page, `?after=`, `noindex, follow`: search engines follow it to the wines, and don't index
 * a page that changes as wines are published. Its link preview's tags: the seller's name, "Wines from
 * {seller}" and the canonical address; and, without a logo, no image, which leaves out the segment's
 * `opengraph-image`.
 */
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

/**
 * A seller's catalogue: the seller, read once per request and shared with the layout, then the
 * wines that match the filters in the address, in the page's language, which the seller decides:
 * the first 24, or, without JavaScript, the 24 after `?after=`. A cursor the API refuses, or one
 * past the last wine, as when wines are unpublished after the link was made, redirects, 307, to the
 * first page, keeping the rest of the query.
 */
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
