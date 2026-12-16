import { isRefusal, listSellerWines } from "@cantilevr/lume-api-client";
import type { Filters } from "@/features/catalogue/model/filters";
import type { Wine } from "@/features/catalogue/model/wine";
import { uncached } from "@/platform/api/client";
import type { Language } from "@/platform/i18n/language";

/** The first page of a catalogue: as many wines as the page shows before loading more. */
const firstPage = 24;

/**
 * The seller's first published wines that match the filters, in the API's order and in the page's
 * language; none when no seller has the address. A filter's value the seller's wines don't have
 * isn't refused: it matches nothing. Any other failure is thrown, for the error page. The address
 * is encoded, as `getSeller` does.
 */
async function listWines(
  address: string,
  language: Language,
  filters: Filters,
): Promise<Wine[] | undefined> {
  try {
    const { items } = await listSellerWines(
      encodeURIComponent(address),
      { limit: firstPage, ...filters },
      { ...uncached, headers: { "Accept-Language": language } },
    );
    return items.map(({ id, producer, name, vintage, region, photoUrl }) => ({
      id,
      producer,
      name,
      vintage,
      region,
      photoUrl,
    }));
  } catch (error) {
    if (isRefusal(error, "cellar.seller.not_found")) return undefined;
    throw error;
  }
}

export { listWines };
