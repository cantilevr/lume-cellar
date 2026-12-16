import { useLocale, useTranslations } from "next-intl";
import { offerSizeOf } from "./offer-size";
import type { Offer } from "@/features/wine/model/wine";
import { formatMoney } from "@/platform/i18n/format";
import { OfferItem } from "@/ui/offer-list";

type Props = {
  offer: Offer;
};

/**
 * A format and its price: its label when it has one, then its size, a case named by its bottles
 * ("Garrafeira, 750 ml", "Case of 6 x 750 ml"). No quantity or Add until the cart.
 */
function OfferRow({ offer }: Props) {
  const t = useTranslations("wine");
  const language = useLocale();
  const format = offerSizeOf(offer, language, (units, size) => t("caseOf", { units, size }));
  return (
    <OfferItem
      label={offer.label ? `${offer.label}, ${format}` : format}
      price={formatMoney(offer.price.cents, offer.price.currency, language)}
    />
  );
}

export { OfferRow };
