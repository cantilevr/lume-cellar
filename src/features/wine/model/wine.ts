/** A format a wine is offered in, and its price, VAT included. */
type Offer = {
  id: string;
  /** The seller's name for it, in the page's language: "Garrafeira". */
  label: string | null;
  /** Bottles in it: 1, or a case's. */
  units: number;
  volumeMl: number;
  price: { cents: number; currency: string };
};

/** A published wine as its page shows it, in the page's language. */
type Wine = {
  id: string;
  producer: string;
  name: string;
  vintage: number | null;
  region: string | null;
  grapes: string[];
  /** In tenths of a percent: `135` is 13.5%. */
  alcohol: number;
  notes: string | null;
  photoUrl: string | null;
  sheetUrl: string | null;
  offers: Offer[];
};

/** The name, followed by the vintage when there is one: "Crasto Superior 2020". */
function titleOf(wine: Wine) {
  return wine.vintage === null ? wine.name : `${wine.name} ${wine.vintage}`;
}

/** The producer, the name and the vintage: "Quinta do Crasto Crasto Superior 2020". */
function fullNameOf(wine: Wine) {
  return `${wine.producer} ${titleOf(wine)}`;
}

/**
 * The format with the lowest price, the first of them on a tie. A published wine has one at least,
 * as publishing requires.
 */
function cheapestOfferOf(wine: Wine) {
  return wine.offers.reduce((cheapest, offer) =>
    offer.price.cents < cheapest.price.cents ? offer : cheapest,
  );
}

export { cheapestOfferOf, fullNameOf, type Offer, titleOf, type Wine };
