import Image from "next/image";
import { initialsOf } from "@/ui/initials";

type Props = {
  name: string;
  logoUrl: string | null;
};

/**
 * A seller's logo, or their initials without one, drawn on the server so it shows without
 * JavaScript. Beside the name, so it says nothing more to a screen reader.
 */
function SellerMark({ name, logoUrl }: Props) {
  return (
    <span
      aria-hidden
      className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-sm md:size-10"
    >
      {logoUrl ? (
        <Image
          src={logoUrl}
          alt=""
          width={40}
          height={40}
          loading="eager"
          className="size-full object-cover"
        />
      ) : (
        initialsOf(name)
      )}
    </span>
  );
}

export { SellerMark };
