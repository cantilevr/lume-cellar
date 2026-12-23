import { getTranslations } from "next-intl/server";
import { offerSizeOf } from "@/features/wine/components/offer-size";
import { cheapestOfferOf, type Wine } from "@/features/wine/model/wine";
import { formatMoney } from "@/platform/i18n/format";
import type { Language } from "@/platform/i18n/language";

async function previewDescriptionOf(wine: Wine, language: Language) {
  const t = await getTranslations("wine");
  const offer = cheapestOfferOf(wine);
  const price = formatMoney(offer.price.cents, offer.price.currency, language);
  const size = offerSizeOf(offer, language, t);

  return wine.region
    ? t("ogWine", { region: wine.region, price, size })
    : t("ogWineNoRegion", { price, size });
}

export { previewDescriptionOf };
