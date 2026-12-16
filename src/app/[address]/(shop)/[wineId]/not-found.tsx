import { headers } from "next/headers";
import { getLocale } from "next-intl/server";
import { getSeller, sellerPath } from "@/features/shop";
import { WineNotFound } from "@/features/wine";
import { addressHeader } from "@/platform/i18n/address";

/**
 * A wine's notFound(), under the seller's header. A not-found page takes no params, so the
 * seller's address is the proxy's header, which it sets on every path under a seller's; the seller,
 * shared with the layout, which found them, says whether "See the catalogue" needs `?lang=`.
 */
export default async function NotFound() {
  const address = (await headers()).get(addressHeader) ?? "";
  const [seller, language] = await Promise.all([getSeller(address), getLocale()]);
  const catalogue = `/${address}`;
  return (
    <WineNotFound catalogueHref={seller ? sellerPath(seller, language, catalogue) : catalogue} />
  );
}
