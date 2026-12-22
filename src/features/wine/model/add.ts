/** A wine's format, as the cart names it. */
type Format = { wineId: string; volumeMl: number; units: number };

/** What an Add did: an Add that changes nothing shows no "Added". */
type AddAnswer = "added" | "unchanged";

/** The cart's `addToCart`, bound to the seller's address: `wine` doesn't import `cart`, which imports it. */
type AddFormat = (format: Format, quantity: number) => Promise<AddAnswer>;

export type { AddAnswer, AddFormat, Format };
