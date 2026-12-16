import type { Filters } from "@/features/catalogue/model/filters";
import type { Wine } from "@/features/catalogue/model/wine";
import type { Language } from "@/platform/i18n/language";

/** Where a buyer left a catalogue: the wines appended after the first 24, the cursor, the scroll. */
type Place = { wines: Wine[]; next: string | null; scrollY: number };

/** A catalogue's place in `sessionStorage`, with the history entry it was left from. */
type Kept = Place & { entry: string };

function storageKey(address: string, filters: Filters, language: Language) {
  return `lume.catalogue:${address}:${language}:${new URLSearchParams(filters)}`;
}

/**
 * The history entry the page is on. Its key stays the same when the browser comes back to it and is
 * new on any other arrival, which is how a back is told. None without the Navigation API, where
 * every arrival starts again.
 */
function currentEntry() {
  return typeof navigation === "undefined"
    ? undefined
    : (navigation.currentEntry?.key ?? undefined);
}

/**
 * The place kept for this catalogue if the browser came back to the entry it was left from, taken
 * out of storage so that a reload, or a later arrival, starts again.
 */
function takePlace(key: string, entry: string): Place | undefined {
  try {
    const kept = JSON.parse(sessionStorage.getItem(key) ?? "null") as Kept | null;
    if (kept?.entry !== entry) return undefined;
    sessionStorage.removeItem(key);
    return { wines: kept.wines, next: kept.next, scrollY: kept.scrollY };
  } catch {
    // Storage the browser refuses, or what isn't ours: starting again is all a buyer loses.
    return undefined;
  }
}

function keepPlace(key: string, entry: string, place: Place) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ ...place, entry } satisfies Kept));
  } catch {
    // Full or refused storage: a back starts again.
  }
}

export { currentEntry, keepPlace, type Place, storageKey, takePlace };
