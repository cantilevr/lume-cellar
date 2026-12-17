import { breakpoint } from "@cantilevr/lume-tokens";
import { BottleWine } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type Props = {
  /** What the card opens. */
  href: string;
  photoUrl: string | null;
  /** Load the photo at once: a card on the first screens. Others wait until they're near. */
  eager: boolean;
  /** Small, above the title. */
  overline: string;
  title: string;
  /** Small, under the title. */
  detail: string | null;
};

/**
 * A card in a `CardGrid`, a link to what it shows: a photo, fitted whole on a muted background, or a
 * bottle without one, and its lines. The photo is resized for the card, which is half a phone's
 * width, or a quarter of the column from `md`; it says nothing the lines don't, so it has no text for
 * a screen reader.
 */
function ProductCard({ href, photoUrl, eager, overline, title, detail }: Props) {
  return (
    <li className="flex">
      <Link
        href={href}
        className="flex flex-1 flex-col overflow-hidden rounded-lg border outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <div className="relative flex aspect-[3/4] items-center justify-center bg-muted">
          {photoUrl ? (
            <Image
              src={photoUrl}
              alt=""
              fill
              sizes={`(min-width: ${breakpoint.md}) 256px, 50vw`}
              loading={eager ? "eager" : "lazy"}
              className="object-contain"
            />
          ) : (
            <BottleWine aria-hidden className="size-10 text-muted-foreground" />
          )}
        </div>
        <div className="flex flex-1 flex-col gap-0.5 p-3">
          <span className="text-xs text-muted-foreground">{overline}</span>
          <span className="text-sm leading-snug font-medium">{title}</span>
          {detail && <span className="text-xs text-muted-foreground">{detail}</span>}
        </div>
      </Link>
    </li>
  );
}

export { ProductCard };
