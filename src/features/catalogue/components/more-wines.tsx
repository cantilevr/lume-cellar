"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { currentEntry, keepPlace, type Place, storageKey, takePlace } from "./place";
import { WineCard } from "./wine-card";
import { cataloguePath, winePath } from "@/features/catalogue/model/address";
import type { Filters } from "@/features/catalogue/model/filters";
import type { Wine, WinePage } from "@/features/catalogue/model/wine";
import type { Language } from "@/platform/i18n/language";
import { CardGrid } from "@/ui/card-grid";
import { LoadMore } from "@/ui/load-more";

/** How long a load runs before the spinner shows: a quicker one shows none. */
const spinnerDelay = 300;

/** The Server Action `moreWines`, as the grid calls it: the page after the cursor `after`. */
type LoadWines = (
  address: string,
  filters: Filters,
  language: Language,
  after: string,
) => Promise<WinePage>;

type Props = {
  /** The page's own cards, the first 24, drawn on the server. */
  children: React.ReactNode;
  /** The seller's address, which their wines' pages are under. */
  address: string;
  filters: Filters;
  /** The page's language, which the next wines are asked in. */
  language: Language;
  /** `?lang=` for the links, when the page isn't in the seller's main language. */
  lang: string | undefined;
  /** The cursor to the wines after the page's own; none when they're all there. */
  next: string | null;
  /** The Server Action `moreWines`, passed by the page. */
  load: LoadWines;
  words: { moreWines: string; loadingMore: string; loadMoreFailed: string; tryAgain: string };
};

/**
 * The catalogue's grid, which loads more as the buyer scrolls: the page's own cards, then the ones
 * it appends, 24 at a time, one call at a time, as the grid's end comes near, until there are no
 * more. A spinner shows once a call takes 300 ms; a failure says so, with "Try again", and keeps the
 * wines loaded. Without JavaScript, the grid's end is a link to the next 24 on a page of their own.
 * As the buyer leaves, it keeps its place, which a back to the same history entry restores.
 */
function MoreWines({ children, address, filters, language, lang, next, load, words }: Props) {
  const [wines, setWines] = useState<Wine[]>([]);
  const [cursor, setCursor] = useState(next);
  const [status, setStatus] = useState<"ready" | "waiting" | "loading" | "failed">("ready");
  const [near, setNear] = useState(false);
  const key = storageKey(address, filters, language);
  // What the grid holds now, for the place kept as the buyer leaves.
  const latest = useRef({ wines, next: cursor });
  // A place restored and not yet scrolled to, until its wines are in.
  const restoring = useRef<Place | undefined>(undefined);

  useLayoutEffect(() => {
    latest.current = { wines, next: cursor };
  }, [wines, cursor]);

  // Back to the entry the buyer left: the wines loaded then, before the first paint.
  useLayoutEffect(() => {
    const entry = currentEntry();
    if (!entry) return;
    const place = takePlace(key, entry);
    if (place) {
      setWines(place.wines);
      setCursor(place.next);
      latest.current = { wines: place.wines, next: place.next };
      restoring.current = place;
    }
    // Leaving, as to a wine: the old page is still in the document, so `scrollY` is the buyer's.
    return () =>
      keepPlace(key, entry, {
        ...latest.current,
        scrollY: restoring.current?.scrollY ?? window.scrollY,
      });
  }, [key]);

  useLayoutEffect(() => {
    const place = restoring.current;
    if (place?.wines !== wines) return;
    window.scrollTo(0, place.scrollY);
    restoring.current = undefined;
  }, [wines]);

  async function loadMore(after: string) {
    setStatus("waiting");
    const spinner = setTimeout(() => setStatus("loading"), spinnerDelay);
    try {
      const page = await load(address, filters, language, after);
      setWines((loaded) => [...loaded, ...page.wines]);
      setCursor(page.next);
      // Near until LoadMore's new observer, watching the end the new cards moved, says it still is.
      setNear(false);
      setStatus("ready");
    } catch {
      setStatus("failed");
    } finally {
      clearTimeout(spinner);
    }
  }

  useEffect(() => {
    if (near && cursor && status === "ready") void loadMore(cursor);
  }, [near, cursor, status]);

  return (
    <>
      <CardGrid>
        {children}
        {wines.map((wine) => (
          <WineCard
            key={wine.id}
            href={winePath(address, wine.id, lang)}
            wine={wine}
            eager={false}
          />
        ))}
      </CardGrid>
      {next && (
        <LoadMore
          onNearChange={setNear}
          loading={status === "loading" ? words.loadingMore : undefined}
          failure={
            status === "failed" && cursor
              ? {
                  message: words.loadMoreFailed,
                  retry: words.tryAgain,
                  onRetry: () => void loadMore(cursor),
                }
              : undefined
          }
          more={
            cursor
              ? { href: cataloguePath(address, filters, lang, cursor), label: words.moreWines }
              : undefined
          }
        />
      )}
    </>
  );
}

export { type LoadWines, MoreWines };
