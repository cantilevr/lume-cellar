"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { listWinesByIds } from "./api/list-wines-by-ids";
import { isAddress, lineAsked } from "./arguments";
import { COOKIE_NAME, cookieOptions } from "./cookie";
import { added, cookieValueOf, isOffered, linesOf, withoutGone } from "./model/cart";
import { getSeller } from "@/features/shop";
import type { AddAnswer, Format } from "@/features/wine";

async function addToCart(address: string, format: Format, quantity: number): Promise<AddAnswer> {
  const answer = await add(address, format, quantity);
  if (answer === "unchanged") refresh();
  return answer;
}

async function add(address: string, format: Format, quantity: number): Promise<AddAnswer> {
  const line = lineAsked(format, quantity);
  if (!line || !isAddress(address)) return "unchanged";

  const seller = await getSeller(address);
  if (!seller?.whatsapp) return "unchanged";

  const store = await cookies();
  const lines = linesOf(store.get(COOKIE_NAME)?.value);
  const wines = await listWinesByIds(address, [...lines.map(({ wineId }) => wineId), line.wineId]);
  if (!wines || !isOffered(line, wines)) return "unchanged";

  const next = added(withoutGone(lines, wines), line);
  if (next === "at most" || next === "full") return "unchanged";

  store.set(COOKIE_NAME, cookieValueOf(next), cookieOptions(address));
  return "added";
}

export { addToCart };
