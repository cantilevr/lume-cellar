import type { Filters } from "@/features/catalogue/model/filters";
import type { Wine } from "@/features/catalogue/model/wine";
import type { Language } from "@/platform/i18n/language";

/** Where a buyer left a catalogue: the wines appended after the first 24, the cursor, the scroll. */
type Place = { wines: Wine[]; next: string | null; scrollY: number };

/** A catalogue's places in `sessionStorage`, one for each history entry it was left from. */
type Kept = Record<string, Place>;

function storageKey(address: string, filters: Filters, language: Language) {
  return `lume.catalogue:${address}:${language}:${new URLSearchParams(filters)}`;
}

/**
 * The history entry the page is on. Its key stays the same when the browser comes back to it and is
 * new on any other arrival, which is how a back is told. None without the Navigation API, where
 * every arrival starts again.
 */
function currentEntry() {
  return typeof navigation === "undefined" ? undefined : navigation.currentEntry?.key;
}

function read(key: string): Kept {
  return (JSON.parse(sessionStorage.getItem(key) ?? "null") as Kept | null) ?? {};
}

/**
 * Keeps the places of the entries still in the history, so they don't pile up, and none once there
 * are none.
 */
function write(key: string, kept: Kept) {
  const inHistory = new Set(navigation.entries().map((entry) => entry.key));
  const places = Object.entries(kept).filter(([entry]) => inHistory.has(entry));
  if (places.length === 0) sessionStorage.removeItem(key);
  else sessionStorage.setItem(key, JSON.stringify(Object.fromEntries(places)));
}

/**
 * The place kept for this catalogue if the browser came back to an entry it was left from, taken
 * out of storage so that a reload, or a later arrival, starts again.
 */
function takePlace(key: string, entry: string): Place | undefined {
  try {
    const kept = read(key);
    const place = kept[entry];
    if (!place) return undefined;
    delete kept[entry];
    write(key, kept);
    return place;
  } catch {
    // Storage the browser refuses, or what isn't ours: starting again is all a buyer loses.
    return undefined;
  }
}

function keepPlace(key: string, entry: string, place: Place) {
  try {
    write(key, { ...read(key), [entry]: place });
  } catch {
    // Full or refused storage: a back starts again.
  }
}

export { currentEntry, keepPlace, type Place, storageKey, takePlace };
