import type { useTranslations } from "next-intl";
import type { Offer } from "@/features/wine/model/wine";
import { formatSize } from "@/platform/i18n/format";
import type { Language } from "@/platform/i18n/language";

/** A format's size, a case named by its bottles: "750 ml", "Case of 6 x 750 ml". */
function offerSizeOf(
  offer: Offer,
  language: Language,
  t: ReturnType<typeof useTranslations<"wine">>,
) {
  const size = formatSize(offer.volumeMl, language);
  return offer.units > 1 ? t("caseOf", { units: offer.units, size }) : size;
}

export { offerSizeOf };
