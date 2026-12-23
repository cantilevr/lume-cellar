import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { getCartCount } from "@/features/cart";
import { getSeller, SellerFrame, sellerPath } from "@/features/shop";
import { languageInUrl, URL_HEADER } from "@/platform/i18n/address";

export default async function ShopLayout({ params, children }: LayoutProps<"/[address]">) {
  const { address } = await params;
  const seller = await getSeller(address);
  if (!seller) notFound();

  const url = (await headers()).get(URL_HEADER) ?? "";
  const { language: asked, without } = languageInUrl(url);
  if (asked && !seller.languages.includes(asked)) redirect(without);

  const language = await getLocale();
  const cart = seller.whatsapp
    ? {
        href: sellerPath(seller, language, `/${address}/cart`),
        count: await getCartCount(address, language, url.split("?")[0] === `/${address}/cart`),
      }
    : undefined;

  return (
    <SellerFrame seller={seller} cart={cart}>
      {children}
    </SellerFrame>
  );
}
