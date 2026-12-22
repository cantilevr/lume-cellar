import { useLocale, useTranslations } from "next-intl";
import { offerSizeOf } from "./offer-size";
import type { Offer } from "@/features/wine/model/wine";
import { formatMoney } from "@/platform/i18n/format";
import { OfferItem } from "@/ui/offer-list";

type Props = {
  offer: Offer;
};

function OfferRow({ offer }: Props) {
  const t = useTranslations("wine");
  const language = useLocale();
  return (
    <OfferItem
      size={offerSizeOf(offer, language, t)}
      price={formatMoney(offer.price.cents, offer.price.currency, language)}
    />
  );
}

export { OfferRow };
