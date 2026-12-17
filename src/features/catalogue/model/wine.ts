type Wine = {
  id: string;
  producer: string;
  name: string;
  vintage: number | null;
  region: string | null;
  photoUrl: string | null;
};

function titleOf(wine: Wine) {
  return wine.vintage === null ? wine.name : `${wine.name} ${wine.vintage}`;
}

type WinePage = { wines: Wine[]; next: string | null };

export { titleOf, type Wine, type WinePage };
