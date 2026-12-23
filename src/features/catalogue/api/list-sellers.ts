import { listSellers as listSellersResponse } from "@cantilevr/lume-api-client";

// The API's largest page.
const PAGE_LIMIT = 200;
// The most sitemaps an index holds.
const INDEX_LIMIT = 50_000;

// So crawlers reading the sitemap index don't page the API on every visit.
const anHour: RequestInit = { next: { revalidate: 3600 } };

async function listSellers(): Promise<string[]> {
  const addresses: string[] = [];
  let after: string | undefined;

  do {
    const { items, next } = await listSellersResponse(
      { limit: PAGE_LIMIT, ...(after && { after }) },
      anHour,
    );
    addresses.push(...items);
    after = next ?? undefined;
  } while (after && addresses.length < INDEX_LIMIT);

  return addresses.slice(0, INDEX_LIMIT);
}

export { listSellers };
