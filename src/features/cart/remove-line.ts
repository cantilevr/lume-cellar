"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { listWinesByIds } from "./api/list-wines-by-ids";
import { formatAsked, isAddress } from "./arguments";
import { COOKIE_NAME, cookieOptions } from "./cookie";
import { cookieValueOf, linesOf, removed, withoutGone } from "./model/cart";
import { getSeller } from "@/features/shop";
import type { Format } from "@/features/wine";

async function removeLine(address: string, format: Format): Promise<void> {
  // Setting the cookie renders the page again; a remove that changes nothing renders it as it is now.
  if (!(await remove(address, format))) refresh();
}

async function remove(address: string, format: Format): Promise<boolean> {
  const asked = formatAsked(format);
  if (!asked || !isAddress(address)) return false;

  const seller = await getSeller(address);
  if (!seller?.whatsapp) return false;

  const store = await cookies();
  const lines = linesOf(store.get(COOKIE_NAME)?.value);
  const next = removed(lines, asked);
  if (!next) return false;

  const wines = await listWinesByIds(
    address,
    lines.map(({ wineId }) => wineId),
  );
  if (!wines) return false;

  store.set(COOKIE_NAME, cookieValueOf(withoutGone(next, wines)), cookieOptions(address));
  return true;
}

export { removeLine };
