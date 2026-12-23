import { cookies } from "next/headers";
import { cache } from "react";
import { listWinesByIds } from "./api/list-wines-by-ids";
import { COOKIE_NAME } from "./cookie";
import { type Cart, cartOf, countOf, isFull, linesOf } from "./model/cart";
import type { Format } from "@/features/wine";
import type { Language } from "@/platform/i18n/language";
import { reportFailure } from "@/platform/observability/failure";

// Read once per request: the shop's layout, a wine's page and the cart's page share the call.
// React's `cache` keys by value, so the ids are one string.
const winesOf = cache((address: string, ids: string, language: Language) =>
  listWinesByIds(address, ids.split(","), language),
);

async function getCart(address: string, language: Language): Promise<Cart | undefined> {
  const lines = linesOf((await cookies()).get(COOKIE_NAME)?.value);
  if (lines.length === 0) return cartOf([], []);

  const wines = await winesOf(address, lines.map(({ wineId }) => wineId).join(","), language);
  return wines && cartOf(lines, wines);
}

async function getCartCount(
  address: string,
  language: Language,
  onCartPage: boolean,
): Promise<number | undefined> {
  try {
    const cart = await getCart(address, language);
    return cart && countOf(cart);
  } catch (error) {
    // The cart's own page shares the call and throws it, so `onRequestError` reports it there, once.
    if (!onCartPage) await reportFailure(error, "cart", { address });
    return undefined;
  }
}

async function getFullCart(address: string, language: Language): Promise<Format[] | undefined> {
  try {
    const cart = await getCart(address, language);
    if (!cart || !isFull(cart.lines)) return undefined;
    return cart.lines.map(({ wine, offer }) => ({
      wineId: wine.id,
      volumeMl: offer.volumeMl,
      units: offer.units,
    }));
  } catch {
    // The layout reports this failure, once.
    return undefined;
  }
}

export { getCart, getCartCount, getFullCart };
