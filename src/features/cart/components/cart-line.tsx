import { useLocale, useTranslations } from "next-intl";
import type { CartLine as Line } from "@/features/cart/model/cart";
import { fullNameOf, offerSizeOf } from "@/features/wine";
import { formatMoney } from "@/platform/i18n/format";
import { LineItem } from "@/ui/line-list";

type Props = {
  line: Line;
  wineHref: string;
};

function CartLine({ line: { wine, offer, quantity }, wineHref }: Props) {
  const t = useTranslations("cart");
  const wineWords = useTranslations("wine");
  const language = useLocale();

  const money = (cents: number) => formatMoney(cents, offer.price.currency, language);
  const unitPrice = t("unitPrice", { quantity, price: money(offer.price.cents) });

  return (
    <LineItem
      href={wineHref}
      photoUrl={wine.photoUrl}
      title={fullNameOf(wine)}
      detail={`${offerSizeOf(offer, language, wineWords)} · ${unitPrice}`}
      price={money(quantity * offer.price.cents)}
    />
  );
}

export { CartLine };
