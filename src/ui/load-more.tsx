"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/ui/button";
import { ButtonLink } from "@/ui/button-link";
import { Spinner } from "@/ui/spinner";

/** About a screen ahead. */
const ahead = "600px";

type Props = {
  onNearChange: (near: boolean) => void;
  loading: string | undefined;
  failure: { message: string; retry: string; onRetry: () => void } | undefined;
  /** None once the list is whole: the end stays, so focus on it isn't lost, and watches nothing. */
  more: { href: string; label: string } | undefined;
};

function LoadMore({ onNearChange, loading, failure, more }: Props) {
  const place = useRef<HTMLDivElement>(null);
  const rest = more?.href;
  // Watched afresh for each rest: once more is in, the new observer's first report says where the
  // end is now, so each approach loads once.
  useEffect(() => {
    const target = place.current;
    if (!target || !rest) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) onNearChange(entry.isIntersecting);
      },
      { rootMargin: `0px 0px ${ahead} 0px` },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [onNearChange, rest]);
  return (
    <div
      ref={place}
      tabIndex={-1}
      className="flex flex-col items-center gap-2 text-sm outline-none"
    >
      <div role="status" className="flex flex-col items-center">
        {loading && (
          <>
            <Spinner className="size-6" />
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
      {more && (
        <noscript>
          <ButtonLink href={more.href}>{more.label}</ButtonLink>
        </noscript>
      )}
    </div>
  );
}

export { LoadMore };
