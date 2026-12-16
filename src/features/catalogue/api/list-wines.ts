import { isRefusal, listSellerWines } from "@cantilevr/lume-api-client";
import type { Filters } from "@/features/catalogue/model/filters";
import type { WinePage } from "@/features/catalogue/model/wine";
import { uncached } from "@/platform/api/client";
import type { Language } from "@/platform/i18n/language";

/** A page of a catalogue: as many wines as it shows before loading more. */
const pageSize = 24;

/**
 * A page of the seller's published wines that match the filters, in the API's order and in the
 * page's language: the first, or the one after the cursor `after`. None when no seller has the
 * address; `cursor refused` when the API refuses `after`, damaged or made for other filters. A
 * filter's value the seller's wines don't have isn't refused: it matches nothing. Any other failure
 * is thrown, for the error page. The address is encoded, as `getSeller` does.
 */
async function listWines(
  address: string,
  language: Language,
  filters: Filters,
  after?: string,
): Promise<WinePage | "cursor refused" | undefined> {
  try {
    const { items, next } = await listSellerWines(
      encodeURIComponent(address),
      { limit: pageSize, ...filters, ...(after && { after }) },
      { ...uncached, headers: { "Accept-Language": language } },
    );
    const wines = items.map(({ id, producer, name, vintage, region, photoUrl }) => ({
      id,
      producer,
      name,
      vintage,
      region,
      photoUrl,
    }));
    return { wines, next };
  } catch (error) {
    if (isRefusal(error, "cellar.seller.not_found")) return undefined;
    if (isRefusal(error, "request.invalid") && error.fields.some(({ field }) => field === "after"))
      return "cursor refused";
    throw error;
  }
}

export { listWines };
