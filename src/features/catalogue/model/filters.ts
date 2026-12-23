type Filters = { producer?: string; region?: string; grape?: string };

const filterNames = ["producer", "region", "grape"] as const;

function filtersFrom(query: Record<string, string | string[] | undefined>): Filters {
  const filters: Filters = {};

  for (const name of filterNames) {
    const [value] = [query[name]].flat();
    if (value) filters[name] = value;
  }

  return filters;
}

function hasFilters(filters: Filters) {
  return filterNames.some((name) => filters[name] !== undefined);
}

export { type Filters, filtersFrom, hasFilters };
