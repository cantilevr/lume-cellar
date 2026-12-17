import Image from "next/image";
import { initialsOf } from "@/ui/initials";

type Props = {
  name: string;
  logoUrl: string | null;
};

/** Hidden from screen readers: it's beside the name, and says nothing more. */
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
