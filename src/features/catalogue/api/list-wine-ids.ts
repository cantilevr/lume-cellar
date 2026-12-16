import { isRefusal, listSellerWines } from "@cantilevr/lume-api-client";
import { uncached } from "@/platform/api/client";

/** The API's largest page. */
const pageLimit = 200;

/** The most wines a sitemap names: with the catalogue, the 50,000 addresses it holds. */
const sitemapLimit = 49_999;

/**
 * The ids of the seller's published wines, in the API's order, up to the 49,999 a sitemap has room
 * for: read 200 at a time until `next` is empty. None when no seller has the address. Any other
 * failure is thrown, for a 500. The address is encoded, as `getSeller` does.
 */
async function listWineIds(address: string): Promise<string[] | undefined> {
  const ids: string[] = [];
  let after: string | undefined;
  try {
    do {
      const { items, next } = await listSellerWines(
        encodeURIComponent(address),
        { limit: pageLimit, ...(after && { after }) },
        uncached,
      );
      ids.push(...items.map(({ id }) => id));
      after = next ?? undefined;
    } while (after && ids.length < sitemapLimit);
  } catch (error) {
    if (isRefusal(error, "cellar.seller.not_found")) return undefined;
    throw error;
  }
  return ids.slice(0, sitemapLimit);
}

export { listWineIds };
