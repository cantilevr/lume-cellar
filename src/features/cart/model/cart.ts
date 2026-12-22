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

/**
 * The lines with this one added: to the same format's quantity, up to 99, in its place, or as a
 * new line at the end. A line already at 99, or a new line beyond 20, isn't added.
 */
function added(lines: Line[], line: Line): Line[] | "at most" | "full" {
  const same = lines.find((each) => sameFormat(each, line));
  if (same?.quantity === maxQuantity) return "at most";
  if (same)
    return lines.map((each) =>
      sameFormat(each, line)
        ? { ...each, quantity: Math.min(maxQuantity, each.quantity + line.quantity) }
        : each,
    );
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

/** The lines of a cookie this app wrote. */
function linesOf(value: string | undefined): Line[] {
  if (!value) return [];
  return value.split("~").map((line) => {
    const [wine = "", volumeMl, units, quantity] = line.split(".");
    return {
      wineId: uuidOf(wine),
      volumeMl: Number(volumeMl),
      units: Number(units),
      quantity: Number(quantity),
    };
  });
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
