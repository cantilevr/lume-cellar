"use client";

import { useEffect, useState } from "react";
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
 */
function MoreWines({ children, address, filters, language, lang, next, load, words }: Props) {
  const [wines, setWines] = useState<Wine[]>([]);
  const [cursor, setCursor] = useState(next);
  const [status, setStatus] = useState<"ready" | "waiting" | "loading" | "failed">("ready");
  const [near, setNear] = useState(false);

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
      {cursor && (
        <LoadMore
          // A new observer for each cursor: its first report says where the end is now.
          key={cursor}
          onNearChange={setNear}
          loading={status === "loading" ? words.loadingMore : undefined}
          failure={
            status === "failed"
              ? {
                  message: words.loadMoreFailed,
                  retry: words.tryAgain,
                  onRetry: () => void loadMore(cursor),
                }
              : undefined
          }
          more={{ href: cataloguePath(address, filters, lang, cursor), label: words.moreWines }}
        />
      )}
    </>
  );
}

export { type LoadWines, MoreWines };
