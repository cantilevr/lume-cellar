type Format = { wineId: string; volumeMl: number; units: number };

type AddAnswer = "added" | "unchanged";

// The cart's `addToCart`, bound to the seller's address: `wine` doesn't import `cart`, which imports it.
type AddFormat = (format: Format, quantity: number) => Promise<AddAnswer>;

export type { AddAnswer, AddFormat, Format };
