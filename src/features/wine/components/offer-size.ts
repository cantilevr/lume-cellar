import type { useTranslations } from "next-intl";
import type { Offer } from "@/features/wine/model/wine";
import { formatSize } from "@/platform/i18n/format";
import type { Language } from "@/platform/i18n/language";

function offerSizeOf(
  offer: Pick<Offer, "volumeMl" | "units">,
  language: Language,
  t: ReturnType<typeof useTranslations<"wine">>,
) {
  const size = formatSize(offer.volumeMl, language);
  return offer.units > 1 ? t("caseOf", { units: offer.units, size }) : size;
}

export { offerSizeOf };
