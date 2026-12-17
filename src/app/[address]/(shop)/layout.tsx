import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getSeller, SellerFrame } from "@/features/shop";
import { languageInUrl, urlHeader } from "@/platform/i18n/address";

export default async function ShopLayout({ params, children }: LayoutProps<"/[address]">) {
  const { address } = await params;
  const seller = await getSeller(address);
  if (!seller) notFound();
  const { language, without } = languageInUrl((await headers()).get(urlHeader) ?? "");
  if (language && !seller.languages.includes(language)) redirect(without);
  return <SellerFrame seller={seller}>{children}</SellerFrame>;
}
