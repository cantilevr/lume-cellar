import { listSellers as listSellersResponse } from "@cantilevr/lume-api-client";

/** The API's largest page. */
const pageLimit = 200;
/** The most sitemaps an index holds. */
const indexLimit = 50_000;

/** An hour, so crawlers reading the sitemap index don't page the API on every visit. */
const anHour: RequestInit = { next: { revalidate: 3600 } };

async function listSellers(): Promise<string[]> {
  const addresses: string[] = [];
  let after: string | undefined;
  do {
    const { items, next } = await listSellersResponse(
      { limit: pageLimit, ...(after && { after }) },
      anHour,
    );
    addresses.push(...items);
    after = next ?? undefined;
  } while (after && addresses.length < indexLimit);
  return addresses.slice(0, indexLimit);
}

export { listSellers };
