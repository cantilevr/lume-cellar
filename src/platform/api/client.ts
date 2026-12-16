import { configure } from "@cantilevr/lume-api-client";

/**
 * The client's settings: the API's address, and 10 seconds for a call, its retries included, after
 * which it fails, for the error page: a buyer waiting longer has gone. It's the client's default
 * too, set here so a change to that default can't change it.
 */
const apiSettings = { baseUrl: process.env.LUME_API_URL, callTimeoutMs: 10_000 };

configure(apiSettings);

/**
 * The options of every call but the sitemap index's: never cached, so what a seller changes in
 * Console shows on the next load (see `patterns/search.md`, Sitemaps).
 */
const uncached: RequestInit = { cache: "no-store" };

export { apiSettings, uncached };
