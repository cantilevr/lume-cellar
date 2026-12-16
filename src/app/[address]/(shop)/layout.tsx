import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getSeller, SellerFrame } from "@/features/shop";
import { languageInUrl, urlHeader } from "@/platform/i18n/address";

/**
 * A seller's pages: the seller, or notFound(). A `?lang=` for a language the seller hasn't
 * redirects, 307, to the same address without it: not 308, which browsers keep, since the seller
 * may add the language later. The query is read from the proxy's header, as a layout can't read it,
 * and given to the header, whose language switch keeps it.
 */
export default async function ShopLayout({ params, children }: LayoutProps<"/[address]">) {
  const { address } = await params;
  const seller = await getSeller(address);
  if (!seller) notFound();
  const url = (await headers()).get(urlHeader) ?? `/${address}`;
  const { language, without } = languageInUrl(url);
  if (language && !seller.languages.includes(language)) redirect(without);
  return (
    <SellerFrame seller={seller} url={url}>
      {children}
    </SellerFrame>
  );
}
