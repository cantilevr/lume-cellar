"use server";

import { listWines } from "./api/list-wines";
import { type Filters, filtersFrom } from "./model/filters";
import type { WinePage } from "./model/wine";
import { type Language, languageNamed } from "@/platform/i18n/language";

async function moreWines(
  address: string,
  filters: Filters,
  language: Language,
  after: string,
): Promise<WinePage> {
  // The arguments come from the browser, whatever their types say.
  const pageLanguage = languageNamed(language);
  if (typeof address !== "string" || typeof after !== "string" || !pageLanguage)
    throw new Error("moreWines: an address, a language and a cursor are needed");

  const page = await listWines(address, pageLanguage, filtersFrom(filters), after);
  if (page === undefined) throw new Error(`moreWines: no seller at ${address}`);
  if (page === "cursor refused") throw new Error("moreWines: the API refused the cursor");
  return page;
}

export { moreWines };
