import { isRefusal, listSellerWines } from "@cantilevr/lume-api-client";
import type { Wine } from "@/features/catalogue/model/wine";
import { uncached } from "@/platform/api/client";
import type { Language } from "@/platform/i18n/language";

/** The first page of a catalogue: as many wines as the page shows before loading more. */
const firstPage = 24;

/**
 * The seller's first published wines, in the API's order and in the page's language; none when no
 * seller has the address. Any other failure is thrown, for the error page. The address is encoded,
 * as `getSeller` does.
 */
async function listWines(address: string, language: Language): Promise<Wine[] | undefined> {
  try {
    const { items } = await listSellerWines(
      encodeURIComponent(address),
      { limit: firstPage },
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
