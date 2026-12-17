import { listSellerWines } from "@cantilevr/lume-api-client";
import { uncached } from "@/platform/api/client";

/** The API's largest page. */
const pageLimit = 200;

/** The most wines a sitemap names: with the catalogue, the 50,000 addresses it holds. */
const sitemapLimit = 49_999;

async function listWineIds(address: string): Promise<string[]> {
  const ids: string[] = [];
  let after: string | undefined;
  do {
    const { items, next } = await listSellerWines(
      encodeURIComponent(address),
      { limit: pageLimit, ...(after && { after }) },
      uncached,
    );
    ids.push(...items.map(({ id }) => id));
    after = next ?? undefined;
  } while (after && ids.length < sitemapLimit);
  return ids.slice(0, sitemapLimit);
}

export { listWineIds };
