/** A wine as a card shows it, in the page's language. */
type Wine = {
  id: string;
  producer: string;
  name: string;
  vintage: number | null;
  region: string | null;
  photoUrl: string | null;
};

/** The name, followed by the vintage when there is one: "Vinha Grande 2020". */
function titleOf(wine: Wine) {
  return wine.vintage === null ? wine.name : `${wine.name} ${wine.vintage}`;
}

export { titleOf, type Wine };

/** A page of a catalogue's wines: the wines, and the cursor to the next page, none at the end. */
type WinePage = { wines: Wine[]; next: string | null };

export type { WinePage };
