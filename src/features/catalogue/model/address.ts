import type { Filters } from "./filters";

function cataloguePath(address: string, filters: Filters, lang?: string, after?: string) {
  const query = new URLSearchParams({ ...filters, ...(lang && { lang }), ...(after && { after }) });
  return query.size > 0 ? `/${address}?${query}` : `/${address}`;
}

function winePath(address: string, wineId: string, lang?: string) {
  return lang ? `/${address}/${wineId}?lang=${lang}` : `/${address}/${wineId}`;
}

function afterFrom(query: Record<string, string | string[] | undefined>) {
  const [after] = [query.after].flat();
  return after || undefined;
}

function withoutAfter(address: string, query: Record<string, string | string[] | undefined>) {
  const rest = new URLSearchParams();
  for (const [name, values] of Object.entries(query))
    if (name !== "after") for (const value of [values ?? []].flat()) rest.append(name, value);
  return rest.size > 0 ? `/${address}?${rest}` : `/${address}`;
}

export { afterFrom, cataloguePath, winePath, withoutAfter };
