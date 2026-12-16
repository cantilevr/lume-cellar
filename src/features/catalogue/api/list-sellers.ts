import { listSellers as listSellersResponse } from "@cantilevr/lume-api-client";

/** The API's largest page, and the most sitemaps an index holds. */
const pageLimit = 200;
const indexLimit = 50_000;

/** An hour, so crawlers reading the sitemap index don't page the API on every visit. */
const anHour: RequestInit = { next: { revalidate: 3600 } };

/**
 * The addresses of the sellers with a published wine, sorted, up to the 50,000 an index holds: read
 * 200 at a time until `next` is empty, since a page can hold fewer, or none. Each page is kept for
 * an hour in Next.js's data cache. Any failure is thrown, for a 500.
 */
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
