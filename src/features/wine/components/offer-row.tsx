import { useLocale, useTranslations } from "next-intl";
import { AddToCart } from "./add-to-cart";
import { offerSizeOf } from "./offer-size";
import type { AddFormat, Format } from "@/features/wine/model/add";
import type { Offer } from "@/features/wine/model/wine";
import { formatMoney } from "@/platform/i18n/format";
import { OfferItem } from "@/ui/offer-list";

type Props = {
  wineId: string;
  offer: Offer;
  /** None for a seller without WhatsApp, who has no cart. */
  addToCart: AddFormat | undefined;
  /** A full cart's formats: Add adds only to one of them. */
  fullCart: Format[] | undefined;
};

function OfferRow({ wineId, offer, addToCart, fullCart }: Props) {
  const t = useTranslations("wine");
  const shop = useTranslations("shop");
  const language = useLocale();
  const format = { wineId, volumeMl: offer.volumeMl, units: offer.units };
  const notInFullCart =
    fullCart !== undefined &&
    !fullCart.some(
      (each) =>
        each.wineId === format.wineId &&
        each.volumeMl === format.volumeMl &&
        each.units === format.units,
    );
  return (
    <OfferItem
      size={offerSizeOf(offer, language, t)}
      price={formatMoney(offer.price.cents, offer.price.currency, language)}
      action={
        addToCart && (
          <AddToCart
            format={format}
            addToCart={addToCart}
            disabled={notInFullCart}
            words={{
              quantity: t("quantity"),
              decrease: shop("decrease"),
              increase: shop("increase"),
              add: t("add"),
              added: t("added"),
              failed: t("cartFailed"),
            }}
          />
        )
      }
    />
  );
}

export { OfferRow };
