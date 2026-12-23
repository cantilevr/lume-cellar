import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getLocale } from "next-intl/server";
import { getSeller, sellerPath } from "@/features/shop";
import { WineNotFound } from "@/features/wine";
import { ADDRESS_HEADER } from "@/platform/i18n/address";

export default async function NotFound() {
  // A not-found page takes no params (see patterns/layout.md, Where a 404 lands).
  const address = (await headers()).get(ADDRESS_HEADER);
  const seller = address ? await getSeller(address) : undefined;
  if (!seller) notFound();
  const language = await getLocale();

  return <WineNotFound catalogueHref={sellerPath(seller, language, `/${address}`)} />;
}
