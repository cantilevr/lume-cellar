"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/ui/button";
import { ButtonLink } from "@/ui/button-link";
import { Spinner } from "@/ui/spinner";

/** How far below the screen the end of a list starts loading more: about a screen ahead. */
const ahead = "600px";

type Props = {
  /** Told whether the end of the list is within `ahead` of the screen, each time that changes. */
  onNearChange: (near: boolean) => void;
  /** The spinner's label, while it shows. */
  loading: string | undefined;
  /** A failed load: its line, and "Try again". */
  failure: { message: string; retry: string; onRetry: () => void } | undefined;
  /** Without JavaScript, the link to the rest, on a page of its own. */
  more: { href: string; label: string };
};

/**
 * The end of a list that loads more as the buyer scrolls, centred under it: it watches its own
 * place, and shows a spinner while loading, in a `status` region that's always there, so a screen
 * reader hears its label, or a failed load's line with "Try again". Without JavaScript, it's a link
 * to the rest, in `noscript`.
 */
function LoadMore({ onNearChange, loading, failure, more }: Props) {
  const place = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const target = place.current;
    if (!target) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) onNearChange(entry.isIntersecting);
      },
      { rootMargin: `0px 0px ${ahead} 0px` },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [onNearChange]);
  return (
    <div
      ref={place}
      tabIndex={-1}
      className="flex flex-col items-center gap-2 text-sm outline-none"
    >
      <div role="status" className="flex flex-col items-center">
        {loading && (
          <>
            <Spinner role="presentation" aria-hidden aria-label={undefined} className="size-6" />
            <span className="sr-only">{loading}</span>
          </>
        )}
      </div>
      {failure && (
        <>
          <span role="alert" className="text-muted-foreground">
            {failure.message}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              // The button goes as the load starts: focus stays at the grid's end, not the page's top.
              place.current?.focus();
              failure.onRetry();
            }}
          >
            {failure.retry}
          </Button>
        </>
      )}
      <noscript>
        <ButtonLink href={more.href}>{more.label}</ButtonLink>
      </noscript>
    </div>
  );
}

export { LoadMore };
