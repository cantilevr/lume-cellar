import { breakpoint } from "@cantilevr/lume-tokens";
import { BottleWine } from "lucide-react";
import Image from "next/image";

type Props = {
  photoUrl: string | null;
};

/**
 * A product's photo, fitted whole on a muted background, or a bottle without one: square on phones,
 * the full width; taller beside the parts wider, five twelfths of the column. It's the page's main
 * picture, so it loads first; it says nothing the title doesn't, so it has no text for a screen
 * reader.
 */
function Gallery({ photoUrl }: Props) {
  return (
    <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-muted md:aspect-[3/4]">
      {photoUrl ? (
        <Image
          src={photoUrl}
          alt=""
          fill
          sizes={`(min-width: ${breakpoint.md}) 440px, 100vw`}
          loading="eager"
          fetchPriority="high"
          className="object-contain"
        />
      ) : (
        <BottleWine aria-hidden className="size-10 text-muted-foreground" />
      )}
    </div>
  );
}

export { Gallery };
