import { useLocale, useTranslations } from "next-intl";
import { CartQuantity, type ChangeQuantity } from "./cart-quantity";
import { CartRemove, type RemoveLine } from "./cart-remove";
import type { CartLine as Line } from "@/features/cart/model/cart";
import { fullNameOf, offerSizeOf } from "@/features/wine";
import { formatMoney } from "@/platform/i18n/format";
import { LineItem } from "@/ui/line-list";

type Props = {
  line: Line;
  wineHref: string;
  changeQuantity: ChangeQuantity;
  removeLine: RemoveLine;
};

function CartLine({
  line: { wine, offer, quantity },
  wineHref,
  changeQuantity,
  removeLine,
}: Props) {
  const t = useTranslations("cart");
  const wineWords = useTranslations("wine");
  const shop = useTranslations("shop");
  const language = useLocale();

  const money = (cents: number) => formatMoney(cents, offer.price.currency, language);
  const unitPrice = t("unitPrice", { quantity, price: money(offer.price.cents) });
  const format = { wineId: wine.id, volumeMl: offer.volumeMl, units: offer.units };

  return (
    <LineItem
      href={wineHref}
      photoUrl={wine.photoUrl}
      title={fullNameOf(wine)}
      detail={`${offerSizeOf(offer, language, wineWords)} · ${unitPrice}`}
      price={money(quantity * offer.price.cents)}
      actions={
        <>
          <CartQuantity
            format={format}
            quantity={quantity}
            changeQuantity={changeQuantity}
            words={{
              quantity: t("quantity"),
              decrease: shop("decrease"),
              increase: shop("increase"),
              failed: t("cartFailed"),
            }}
          />
          <CartRemove
            format={format}
            removeLine={removeLine}
            words={{ remove: t("remove"), failed: t("cartFailed") }}
          />
        </>
      }
    />
  );
}

export { CartLine };
