/** A wine in one of its formats, told apart by its size and units, and how many. */
type Line = {
  wineId: string;
  volumeMl: number;
  units: number;
  quantity: number;
};

/** A wine's format as it is now, its price VAT included. */
type CartOffer = {
  volumeMl: number;
  units: number;
  price: { cents: number; currency: string };
};

/** A published wine as the cart reads it: what a line shows, and which formats it still offers. */
type CartWine = {
  id: string;
  producer: string;
  name: string;
  vintage: number | null;
  photoUrl: string | null;
  offers: CartOffer[];
};

/** A line still offered, with its wine and its format as they are now. */
type CartLine = {
  wine: Omit<CartWine, "offers">;
  offer: CartOffer;
  quantity: number;
};

/** The lines still offered, in the order they were added, and their sum. */
type Cart = {
  lines: CartLine[];
  total: { cents: number; currency: string };
};

const maxQuantity = 99;
const maxLines = 20;

function sameFormat(a: Omit<Line, "quantity">, b: Omit<Line, "quantity">) {
  return a.wineId === b.wineId && a.volumeMl === b.volumeMl && a.units === b.units;
}

function offerOf(line: Omit<Line, "quantity">, wine: CartWine) {
  return wine.offers.find(
    (offer) => offer.volumeMl === line.volumeMl && offer.units === line.units,
  );
}

function isOffered(line: Omit<Line, "quantity">, wines: CartWine[]) {
  return wines.some((wine) => wine.id === line.wineId && offerOf(line, wine) !== undefined);
}

/** The lines still offered: a wine the API answered, in a format it still has. */
function withoutGone(lines: Line[], wines: CartWine[]) {
  return lines.filter((line) => isOffered(line, wines));
}

/**
 * The cart as it is now: each line still offered, in the cookie's order, with its wine and format
 * at today's prices. The API answers the wines in the list's order, not the cookie's.
 */
function cartOf(lines: Line[], wines: CartWine[]): Cart {
  const offered = lines.flatMap(({ wineId, volumeMl, units, quantity }) => {
    const wine = wines.find(({ id }) => id === wineId);
    const offer = wine && offerOf({ wineId, volumeMl, units }, wine);
    if (!wine || !offer) return [];
    const { id, producer, name, vintage, photoUrl } = wine;
    return [{ wine: { id, producer, name, vintage, photoUrl }, offer, quantity }];
  });
  const cents = offered.reduce((sum, { offer, quantity }) => sum + quantity * offer.price.cents, 0);
  return { lines: offered, total: { cents, currency: "EUR" } };
}

/** The header's count: the bottles and cases of the lines still offered. */
function countOf(cart: Cart) {
  return cart.lines.reduce((sum, { quantity }) => sum + quantity, 0);
}

/** 20 lines, the most a cart holds: it takes no new line, only more of one it has. */
function isFull(lines: unknown[]) {
  return lines.length >= maxLines;
}

/** The lines with this one's quantity added to its format's, up to 99. */
function addedTo(lines: Line[], line: Line) {
  return lines.map((each) =>
    sameFormat(each, line)
      ? { ...each, quantity: Math.min(maxQuantity, each.quantity + line.quantity) }
      : each,
  );
}

/**
 * The lines with this one added: to the same format's quantity, up to 99, in its place, or as a
 * new line at the end. A line already at 99, or a new line beyond 20, isn't added.
 */
function added(lines: Line[], line: Line): Line[] | "at most" | "full" {
  const same = lines.find((each) => sameFormat(each, line));
  if (same?.quantity === maxQuantity) return "at most";
  if (same) return addedTo(lines, line);
  if (isFull(lines)) return "full";
  return [...lines, line];
}

/** A wine's id, a UUID, as its 16 bytes in base64url: 22 characters. */
function compactId(id: string) {
  return Buffer.from(id.replaceAll("-", ""), "hex").toString("base64url");
}

function uuidOf(compact: string) {
  const hex = Buffer.from(compact, "base64url").toString("hex");
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}

/** The cookie's value: `wine.ml.units.quantity`, lines joined by `~`. */
function cookieValueOf(lines: Line[]) {
  return lines
    .map(({ wineId, volumeMl, units, quantity }) =>
      [compactId(wineId), volumeMl, units, quantity].join("."),
    )
    .join("~");
}

const compactIdForm = /^[A-Za-z0-9_-]{22}$/;
const wholeAboveZero = /^[1-9][0-9]*$/;
const quantityForm = /^[1-9][0-9]?$/;

/** A line as the cookie holds it, or undefined for one that breaks a rule. */
function lineOf(text: string): Line | undefined {
  const fields = text.split(".");
  if (fields.length !== 4) return undefined;
  const [wine, volumeMl, units, quantity] = fields;
  if (!compactIdForm.test(wine)) return undefined;
  const wineId = uuidOf(wine);
  // Each id has one spelling: the 22nd character's unused bits are zero.
  if (compactId(wineId) !== wine) return undefined;
  if (!wholeAboveZero.test(volumeMl) || !wholeAboveZero.test(units)) return undefined;
  if (!quantityForm.test(quantity)) return undefined;
  const line = {
    wineId,
    volumeMl: Number(volumeMl),
    units: Number(units),
    quantity: Number(quantity),
  };
  if (!Number.isSafeInteger(line.volumeMl) || !Number.isSafeInteger(line.units)) return undefined;
  return line;
}

/** Two lines for the same format as one, in the first one's place, summed up to 99. */
function merged(lines: Line[]) {
  return lines.reduce<Line[]>(
    (kept, line) =>
      kept.some((each) => sameFormat(each, line)) ? addedTo(kept, line) : [...kept, line],
    [],
  );
}

/**
 * The cookie's lines, read strictly, since it comes from the browser: a value that breaks any rule,
 * or holds more than 20 lines, is an empty cart.
 */
function linesOf(value: string | undefined): Line[] {
  if (!value) return [];
  const texts = value.split("~");
  if (texts.length > maxLines) return [];
  const lines = texts.map(lineOf).filter((line) => line !== undefined);
  if (lines.length < texts.length) return [];
  return merged(lines);
}

export {
  added,
  type Cart,
  type CartLine,
  cartOf,
  type CartWine,
  cookieValueOf,
  countOf,
  isFull,
  isOffered,
  type Line,
  linesOf,
  maxQuantity,
  withoutGone,
};
