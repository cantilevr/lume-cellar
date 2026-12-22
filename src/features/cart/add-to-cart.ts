"use server";

import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { listWinesByIds } from "./api/list-wines-by-ids";
import { cookieName, cookieOptions } from "./cookie";
import {
  added,
  cookieValueOf,
  isOffered,
  type Line,
  linesOf,
  maxQuantity,
  withoutGone,
} from "./model/cart";
import { getSeller } from "@/features/shop";
import type { AddAnswer, Format } from "@/features/wine";
import { addressOf } from "@/platform/i18n/address";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isCount(value: unknown, max = Infinity): value is number {
  return Number.isInteger(value) && (value as number) >= 1 && (value as number) <= max;
}

/** An address in its normal form, as the page's own. */
function isAddress(address: unknown): address is string {
  if (typeof address !== "string") return false;
  const parsed = addressOf(`/${address}`);
  return typeof parsed === "object" && parsed.normal === address;
}

/** The line asked for, read as the cookie is: the arguments come from the browser. */
function lineAsked(format: Format, quantity: number): Line | undefined {
  if (typeof format !== "object" || format === null) return undefined;
  const { wineId, volumeMl, units } = format;
  if (typeof wineId !== "string" || !uuid.test(wineId)) return undefined;
  if (!isCount(volumeMl) || !isCount(units) || !isCount(quantity, maxQuantity)) return undefined;
  return { wineId: wineId.toLowerCase(), volumeMl, units, quantity };
}

/**
 * Adds a published wine's format to the seller's cart, writing it without the lines no longer
 * offered. Anything else changes nothing, and renders the page again, so it shows the wine as it is
 * now: an Add that adds renders it by setting the cookie. A failed call throws, changing nothing.
 */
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
  const lines = linesOf(store.get(cookieName)?.value);
  const wines = await listWinesByIds(address, [...lines.map(({ wineId }) => wineId), line.wineId]);
  if (!wines || !isOffered(line, wines)) return "unchanged";
  const next = added(withoutGone(lines, wines), line);
  if (next === "at most" || next === "full") return "unchanged";
  store.set(cookieName, cookieValueOf(next), cookieOptions(address));
  return "added";
}

export { addToCart };
