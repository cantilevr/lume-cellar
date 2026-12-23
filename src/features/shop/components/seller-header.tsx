import { useLocale, useTranslations } from "next-intl";
import { LanguageChoice } from "./language-choice";
import type { Seller } from "@/features/shop/model/seller";
import { shownCount, SiteHeader } from "@/ui/site-header";

/** The header's cart: its address, and the count of what's still offered, none when unread. */
type HeaderCart = {
  href: string;
  count: number | undefined;
};

type Props = {
  seller: Seller;
  /** None for a seller without WhatsApp. */
  cart: HeaderCart | undefined;
};

function SellerHeader({ seller, cart }: Props) {
  const t = useTranslations("shop");
  const language = useLocale();
  return (
    <SiteHeader
      name={seller.name}
      logoUrl={seller.logoUrl}
      language={
        seller.languages.length > 1 && <LanguageChoice label={t("language")} language={language} />
      }
      cart={
        cart && {
          ...cart,
          label: t("cart"),
          name: cart.count ? t("cartLink", { count: shownCount(cart.count) }) : t("cart"),
        }
      }
    />
  );
}

export { type HeaderCart, SellerHeader };
