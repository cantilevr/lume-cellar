import { type Line, MAX_QUANTITY } from "./model/cart";
import type { Format } from "@/features/wine";
import { addressOf } from "@/platform/i18n/address";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isCount(value: unknown, max = Infinity): value is number {
  return Number.isInteger(value) && (value as number) >= 1 && (value as number) <= max;
}

function isAddress(address: unknown): address is string {
  if (typeof address !== "string") return false;
  const parsed = addressOf(`/${address}`);
  // In its normal form, as the page's own.
  return typeof parsed === "object" && parsed.normal === address;
}

// The arguments come from the browser, whatever their types say.
function formatAsked(format: Format): Format | undefined {
  if (typeof format !== "object" || format === null) return undefined;
  const { wineId, volumeMl, units } = format;
  if (typeof wineId !== "string" || !UUID.test(wineId)) return undefined;
  if (!isCount(volumeMl) || !isCount(units)) return undefined;

  return { wineId: wineId.toLowerCase(), volumeMl, units };
}

function lineAsked(format: Format, quantity: number): Line | undefined {
  const asked = formatAsked(format);
  if (!asked || !isCount(quantity, MAX_QUANTITY)) return undefined;

  return { ...asked, quantity };
}

export { formatAsked, isAddress, lineAsked };
