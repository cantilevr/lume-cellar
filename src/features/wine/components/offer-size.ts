import type { Offer } from "@/features/wine/model/wine";
import { formatSize } from "@/platform/i18n/format";
import type { Language } from "@/platform/i18n/language";

/** A format's size, a case named by its bottles: "750 ml", "Case of 6 x 750 ml". */
function offerSizeOf(
  offer: Offer,
  language: Language,
  caseOf: (units: number, size: string) => string,
) {
  const size = formatSize(offer.volumeMl, language);
  return offer.units > 1 ? caseOf(offer.units, size) : size;
}

export { offerSizeOf };
