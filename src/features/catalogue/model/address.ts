import type { Filters } from "./filters";

/**
 * The catalogue's address, with the filters, `?lang=` when given, and `after`, the cursor to a later
 * page, when given: `/quinta-x?region=Douro&lang=en&after=abc`.
 */
function cataloguePath(address: string, filters: Filters, lang?: string, after?: string) {
  const query = new URLSearchParams({ ...filters, ...(lang && { lang }), ...(after && { after }) });
  return query.size > 0 ? `/${address}?${query}` : `/${address}`;
}

/** A wine's page, with `?lang=` when given. */
function winePath(address: string, wineId: string, lang?: string) {
  return lang ? `/${address}/${wineId}?lang=${lang}` : `/${address}/${wineId}`;
}

/** The cursor to a later page in a page's query, `?after=`: its first value, if not empty. */
function afterFrom(query: Record<string, string | string[] | undefined>) {
  const [after] = [query.after].flat();
  return after || undefined;
}

/**
 * A page's query without `after`: the first page of what it shows, in the language it asks for.
 */
function withoutAfter(address: string, query: Record<string, string | string[] | undefined>) {
  const rest = new URLSearchParams();
  for (const [name, values] of Object.entries(query))
    if (name !== "after") for (const value of [values ?? []].flat()) rest.append(name, value);
  return rest.size > 0 ? `/${address}?${rest}` : `/${address}`;
}

export { afterFrom, cataloguePath, winePath, withoutAfter };
