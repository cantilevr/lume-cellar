type Line = {
  wineId: string;
  volumeMl: number;
  units: number;
  quantity: number;
};

type CartOffer = {
  volumeMl: number;
  units: number;
  price: { cents: number; currency: string };
};

type CartWine = {
  id: string;
  producer: string;
  name: string;
  vintage: number | null;
  photoUrl: string | null;
  offers: CartOffer[];
};

type CartLine = {
  wine: Omit<CartWine, "offers">;
  offer: CartOffer;
  quantity: number;
};

type Cart = {
  lines: CartLine[];
  total: { cents: number; currency: string };
  // The cookie still holds lines no longer offered, until the next change writes it without them.
  dropped: boolean;
};

const MAX_QUANTITY = 99;
const MAX_LINES = 20;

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

function withoutGone(lines: Line[], wines: CartWine[]) {
  return lines.filter((line) => isOffered(line, wines));
}

function cartOf(lines: Line[], wines: CartWine[]): Cart {
  const offered = lines.flatMap(({ wineId, volumeMl, units, quantity }) => {
    const wine = wines.find(({ id }) => id === wineId);
    const offer = wine && offerOf({ wineId, volumeMl, units }, wine);
    if (!wine || !offer) return [];
    const { id, producer, name, vintage, photoUrl } = wine;
    return [{ wine: { id, producer, name, vintage, photoUrl }, offer, quantity }];
  });

  const cents = offered.reduce((sum, { offer, quantity }) => sum + quantity * offer.price.cents, 0);
  return {
    lines: offered,
    total: { cents, currency: "EUR" },
    dropped: offered.length < lines.length,
  };
}

function countOf(cart: Cart) {
  return cart.lines.reduce((sum, { quantity }) => sum + quantity, 0);
}

function isFull(lines: unknown[]) {
  return lines.length >= MAX_LINES;
}

function addedTo(lines: Line[], line: Line) {
  return lines.map((each) =>
    sameFormat(each, line)
      ? { ...each, quantity: Math.min(MAX_QUANTITY, each.quantity + line.quantity) }
      : each,
  );
}

function added(lines: Line[], line: Line): Line[] | "at most" | "full" {
  const same = lines.find((each) => sameFormat(each, line));
  if (same?.quantity === MAX_QUANTITY) return "at most";
  if (same) return addedTo(lines, line);
  if (isFull(lines)) return "full";
  return [...lines, line];
}

// A line no longer in the cart isn't added again.
function changed(lines: Line[], line: Line): Line[] | undefined {
  if (!lines.some((each) => sameFormat(each, line))) return undefined;
  return lines.map((each) => (sameFormat(each, line) ? line : each));
}

// A line no longer in the cart is already gone.
function removed(lines: Line[], format: Omit<Line, "quantity">): Line[] | undefined {
  if (!lines.some((each) => sameFormat(each, format))) return undefined;
  return lines.filter((each) => !sameFormat(each, format));
}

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

function cookieValueOf(lines: Line[]) {
  return lines
    .map(({ wineId, volumeMl, units, quantity }) =>
      [compactId(wineId), volumeMl, units, quantity].join("."),
    )
    .join("~");
}

const COMPACT_ID_FORM = /^[A-Za-z0-9_-]{22}$/;
const WHOLE_ABOVE_ZERO = /^[1-9][0-9]*$/;
const QUANTITY_FORM = /^[1-9][0-9]?$/;

function lineOf(text: string): Line | undefined {
  const fields = text.split(".");
  if (fields.length !== 4) return undefined;

  const [wine, volumeMl, units, quantity] = fields;
  if (!COMPACT_ID_FORM.test(wine)) return undefined;
  const wineId = uuidOf(wine);
  if (compactId(wineId) !== wine) return undefined;
  if (!WHOLE_ABOVE_ZERO.test(volumeMl) || !WHOLE_ABOVE_ZERO.test(units)) return undefined;
  if (!QUANTITY_FORM.test(quantity)) return undefined;

  const line = {
    wineId,
    volumeMl: Number(volumeMl),
    units: Number(units),
    quantity: Number(quantity),
  };
  if (!Number.isSafeInteger(line.volumeMl) || !Number.isSafeInteger(line.units)) return undefined;
  return line;
}

function merged(lines: Line[]) {
  return lines.reduce<Line[]>(
    (kept, line) =>
      kept.some((each) => sameFormat(each, line)) ? addedTo(kept, line) : [...kept, line],
    [],
  );
}

function linesOf(value: string | undefined): Line[] {
  if (!value) return [];
  const texts = value.split("~");
  if (texts.length > MAX_LINES) return [];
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
  changed,
  cookieValueOf,
  countOf,
  isFull,
  isOffered,
  type Line,
  linesOf,
  MAX_QUANTITY,
  removed,
  withoutGone,
};
