import { cookies } from "next/headers";
import { listWinesByIds } from "./api/list-wines-by-ids";
import { cookieName } from "./cookie";
import { type Cart, cartOf, linesOf } from "./model/cart";
import type { Language } from "@/platform/i18n/language";

/**
 * The seller's cart as it is now, read from its cookie, in the page's language; undefined once the
 * seller is gone. A cart with nothing in it calls nothing.
 */
async function getCart(address: string, language: Language): Promise<Cart | undefined> {
  const lines = linesOf((await cookies()).get(cookieName)?.value);
  if (lines.length === 0) return cartOf([], []);
  const wines = await listWinesByIds(
    address,
    lines.map(({ wineId }) => wineId),
    language,
  );
  return wines && cartOf(lines, wines);
}

export { getCart };
