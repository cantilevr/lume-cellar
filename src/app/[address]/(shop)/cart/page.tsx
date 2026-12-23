import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import {
  CartPage,
  changeQuantity,
  emptyCart,
  getCart,
  orderMessageOf,
  removeLine,
} from "@/features/cart";
import { getSeller, mainLanguageOf, sellerPath, whatsAppLink } from "@/features/shop";
import { languageNamed } from "@/platform/i18n/language";

export async function generateMetadata({
  params,
}: PageProps<"/[address]/cart">): Promise<Metadata> {
  const { address } = await params;
  const [seller, t] = await Promise.all([getSeller(address), getTranslations("shop")]);
  if (!seller) return {};

  return { title: `${t("cart")} · ${seller.name}`, robots: { index: false } };
}

export default async function CartRoute({ params, searchParams }: PageProps<"/[address]/cart">) {
  const { address } = await params;
  const seller = await getSeller(address);
  if (!seller) notFound();

  if (!seller.whatsapp) {
    // No cart: the catalogue, keeping `?lang=`. The layout renders beside the page, so a language
    // the seller hasn't is dropped here too, as the layout would.
    const { lang } = await searchParams;
    const language = languageNamed(typeof lang === "string" ? lang : null);
    const kept = language && seller.languages.includes(language);
    redirect(kept ? `/${address}?lang=${language}` : `/${address}`);
  }

  const language = await getLocale();
  const sellersLanguage = mainLanguageOf(seller);
  // The message is in the seller's language, so their wines' names are read in it.
  const pagesCart = getCart(address, language);
  const [cart, sellersCart] = await Promise.all([
    pagesCart,
    language === sellersLanguage ? pagesCart : getCart(address, sellersLanguage),
  ]);
  if (!cart || !sellersCart) notFound();

  return (
    <CartPage
      cart={cart}
      catalogueHref={sellerPath(seller, language, `/${address}`)}
      wineHref={(wineId) => sellerPath(seller, language, `/${address}/${wineId}`)}
      sendLink={whatsAppLink(seller.whatsapp, orderMessageOf(seller, sellersCart))}
      changeQuantity={changeQuantity.bind(null, address)}
      removeLine={removeLine.bind(null, address)}
      emptyCart={emptyCart.bind(null, address)}
    />
  );
}
