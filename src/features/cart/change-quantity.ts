"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { listWinesByIds } from "./api/list-wines-by-ids";
import { isAddress, lineAsked } from "./arguments";
import { COOKIE_NAME, cookieOptions } from "./cookie";
import { changed, cookieValueOf, isOffered, linesOf, withoutGone } from "./model/cart";
import { getSeller } from "@/features/shop";
import type { Format } from "@/features/wine";

async function changeQuantity(address: string, format: Format, quantity: number): Promise<void> {
  // Setting the cookie renders the page again; a change that changes nothing renders it as it is now.
  if (!(await change(address, format, quantity))) refresh();
}

async function change(address: string, format: Format, quantity: number): Promise<boolean> {
  const line = lineAsked(format, quantity);
  if (!line || !isAddress(address)) return false;

  const seller = await getSeller(address);
  if (!seller?.whatsapp) return false;

  const store = await cookies();
  const lines = linesOf(store.get(COOKIE_NAME)?.value);
  const next = changed(lines, line);
  if (!next) return false;

  const wines = await listWinesByIds(
    address,
    lines.map(({ wineId }) => wineId),
  );
  if (!wines || !isOffered(line, wines)) return false;

  store.set(COOKIE_NAME, cookieValueOf(withoutGone(next, wines)), cookieOptions(address));
  return true;
}

export { changeQuantity };
