/** A wine in one of its formats, told apart by its size and units, and how many. */
type Line = {
  wineId: string;
  volumeMl: number;
  units: number;
  quantity: number;
};

/** A wine as the cart reads it: which formats it still offers. */
type CartWine = {
  id: string;
  offers: { volumeMl: number; units: number }[];
};

const maxQuantity = 99;
const maxLines = 20;

function sameFormat(a: Omit<Line, "quantity">, b: Omit<Line, "quantity">) {
  return a.wineId === b.wineId && a.volumeMl === b.volumeMl && a.units === b.units;
}

function isOffered(line: Omit<Line, "quantity">, wines: CartWine[]) {
  return wines.some(
    (wine) =>
      wine.id === line.wineId &&
      wine.offers.some((offer) => offer.volumeMl === line.volumeMl && offer.units === line.units),
  );
}

/** The lines still offered: a wine the API answered, in a format it still has. */
function withoutGone(lines: Line[], wines: CartWine[]) {
  return lines.filter((line) => isOffered(line, wines));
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
  if (lines.length >= maxLines) return "full";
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
  const [wine, volumeMl, units, quantity] = fields as [string, string, string, string];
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

/**
 * Two lines for the same format as one, in the first one's place, their quantities summed up to
 * 99.
 */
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
  type CartWine,
  cookieValueOf,
  isOffered,
  type Line,
  linesOf,
  maxQuantity,
  withoutGone,
};
