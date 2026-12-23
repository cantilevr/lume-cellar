import { useLocale, useTranslations } from "next-intl";
import { CartQuantity, type ChangeQuantity } from "./cart-quantity";
import type { CartLine as Line } from "@/features/cart/model/cart";
import { fullNameOf, offerSizeOf } from "@/features/wine";
import { formatMoney } from "@/platform/i18n/format";
import { LineItem } from "@/ui/line-list";

type Props = {
  line: Line;
  wineHref: string;
  changeQuantity: ChangeQuantity;
};

function CartLine({ line: { wine, offer, quantity }, wineHref, changeQuantity }: Props) {
  const t = useTranslations("cart");
  const wineWords = useTranslations("wine");
  const shop = useTranslations("shop");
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
      actions={
        <CartQuantity
          format={{ wineId: wine.id, volumeMl: offer.volumeMl, units: offer.units }}
          quantity={quantity}
          changeQuantity={changeQuantity}
          words={{
            quantity: t("quantity"),
            decrease: shop("decrease"),
            increase: shop("increase"),
            failed: t("cartFailed"),
          }}
        />
      }
    />
  );
}

export { CartLine };
