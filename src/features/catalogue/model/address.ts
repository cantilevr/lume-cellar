function winePath(address: string, wineId: string, lang?: string) {
  return lang ? `/${address}/${wineId}?lang=${lang}` : `/${address}/${wineId}`;
}

export { winePath };
