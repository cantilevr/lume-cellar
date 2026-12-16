import { getTranslations } from "next-intl/server";
import { offerSizeOf } from "@/features/wine/components/offer-size";
import { cheapestOfferOf, type Wine } from "@/features/wine/model/wine";
import { formatMoney } from "@/platform/i18n/format";
import type { Language } from "@/platform/i18n/language";

/**
 * A wine's preview's description, in the page's language: its region, then its cheapest format's
 * price and size, "Douro · From €18.50, 750 ml"; without a region, the price and size alone.
 */
async function previewDescriptionOf(wine: Wine, language: Language) {
  const t = await getTranslations("wine");
  const offer = cheapestOfferOf(wine);
  const price = formatMoney(offer.price.cents, offer.price.currency, language);
  const size = offerSizeOf(offer, language, (units, size) => t("caseOf", { units, size }));
  return wine.region
    ? t("ogWine", { region: wine.region, price, size })
    : t("ogWineNoRegion", { price, size });
}

export { previewDescriptionOf };
