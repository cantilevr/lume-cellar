import { cookies } from "next/headers";
import { cache } from "react";
import { listWinesByIds } from "./api/list-wines-by-ids";
import { cookieName } from "./cookie";
import { type Cart, cartOf, countOf, isFull, linesOf } from "./model/cart";
import type { Format } from "@/features/wine";
import type { Language } from "@/platform/i18n/language";
import { reportFailure } from "@/platform/observability/failure";

/**
 * The cart's wines, read once per request: the shop's layout, for the header's count, a wine's
 * page, for a full cart, and the cart's page share the call. React's `cache` keys by value, so
 * the ids are one string.
 */
const winesOf = cache((address: string, ids: string, language: Language) =>
  listWinesByIds(address, ids.split(","), language),
);

/**
 * The seller's cart as it is now, read from its cookie, in the page's language; undefined once the
 * seller is gone. A cart with nothing in it calls nothing.
 */
async function getCart(address: string, language: Language): Promise<Cart | undefined> {
  const lines = linesOf((await cookies()).get(cookieName)?.value);
  if (lines.length === 0) return cartOf([], []);
  const wines = await winesOf(address, lines.map(({ wineId }) => wineId).join(","), language);
  return wines && cartOf(lines, wines);
}

/**
 * The header's count: undefined when the cart's wines can't be read, whatever the failure, so the
 * page shows without it. The failure is logged and sent to Sentry, but on the cart's own page, which
 * shares the call and throws it, so `onRequestError` reports it, once.
 */
async function getCartCount(
  address: string,
  language: Language,
  onCartPage: boolean,
): Promise<number | undefined> {
  try {
    const cart = await getCart(address, language);
    return cart && countOf(cart);
  } catch (error) {
    if (!onCartPage) await reportFailure(error, "cart", { address });
    return undefined;
  }
}

/**
 * A full cart's formats, the only ones a wine's page can still add; undefined for a cart with room,
 * or when its wines can't be read, so Add is as usual. The layout reports that failure, once.
 */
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
    return undefined;
  }
}

export { getCart, getCartCount, getFullCart };
