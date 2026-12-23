import { isRefusal, listSellerWines } from "@cantilevr/lume-api-client";
import type { Filters } from "@/features/catalogue/model/filters";
import type { WinePage } from "@/features/catalogue/model/wine";
import { uncached } from "@/platform/api/client";
import type { Language } from "@/platform/i18n/language";

const PAGE_SIZE = 24;

// Without a cursor, none is refused: the first page.
function listWines(
  address: string,
  language: Language,
  filters: Filters,
): Promise<WinePage | undefined>;
function listWines(
  address: string,
  language: Language,
  filters: Filters,
  after: string,
): Promise<WinePage | "cursor refused" | undefined>;
async function listWines(
  address: string,
  language: Language,
  filters: Filters,
  after?: string,
): Promise<WinePage | "cursor refused" | undefined> {
  try {
    const { items, next } = await listSellerWines(
      encodeURIComponent(address),
      { limit: PAGE_SIZE, ...filters, ...(after && { after }) },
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
