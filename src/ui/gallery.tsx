import { breakpoint } from "@cantilevr/lume-tokens";
import { BottleWine } from "lucide-react";
import Image from "next/image";

type Props = {
  photoUrl: string | null;
};

function Gallery({ photoUrl }: Props) {
  return (
    <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-lg bg-muted md:aspect-[3/4]">
      {photoUrl ? (
        <Image
          src={photoUrl}
          // It says nothing the title doesn't.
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
