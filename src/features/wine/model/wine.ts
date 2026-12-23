type Offer = {
  // Bottles: 1, or a case's.
  units: number;
  volumeMl: number;
  // VAT included.
  price: { cents: number; currency: string };
};

type Wine = {
  id: string;
  producer: string;
  name: string;
  vintage: number | null;
  region: string | null;
  grapes: string[];
  // In tenths of a percent: `135` is 13.5%.
  alcohol: number;
  notes: string | null;
  photoUrl: string | null;
  sheetUrl: string | null;
  offers: Offer[];
};

type Named = Pick<Wine, "producer" | "name" | "vintage">;

function titleOf(wine: Named) {
  return wine.vintage === null ? wine.name : `${wine.name} ${wine.vintage}`;
}

function fullNameOf(wine: Named) {
  return `${wine.producer} ${titleOf(wine)}`;
}

function cheapestOfferOf(wine: Wine) {
  // A published wine has one offer at least, as publishing requires.
  return wine.offers.reduce((cheapest, offer) =>
    offer.price.cents < cheapest.price.cents ? offer : cheapest,
  );
}

export { cheapestOfferOf, fullNameOf, type Offer, titleOf, type Wine };
