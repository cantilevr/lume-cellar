"use server";

import { listWines } from "./api/list-wines";
import { type Filters, filtersFrom } from "./model/filters";
import type { WinePage } from "./model/wine";
import { type Language, languageNamed } from "@/platform/i18n/language";

/**
 * The Server Action `MoreWines` calls as the buyer scrolls: the page of the seller's wines after the
 * cursor, as data. Its arguments come from the browser, whatever their types say, so each is read as
 * the page reads its own.
 * A failure is thrown, so it's logged and sent to Sentry as a page's is, and the browser says it
 * couldn't load more: no answer, a 5xx, and a refusal, as a seller gone or a cursor refused.
 */
async function moreWines(
  address: string,
  filters: Filters,
  language: Language,
  after: string,
): Promise<WinePage> {
  const pageLanguage = languageNamed(language);
  if (typeof address !== "string" || typeof after !== "string" || !pageLanguage)
    throw new Error("moreWines: an address, a language and a cursor are needed");
  const page = await listWines(address, pageLanguage, filtersFrom(filters), after);
  if (page === undefined) throw new Error(`moreWines: no seller at ${address}`);
  if (page === "cursor refused") throw new Error("moreWines: the API refused the cursor");
  return page;
}

export { moreWines };
