import Image from "next/image";
import { initialsOf } from "@/ui/initials";

type Props = {
  name: string;
  logoUrl: string | null;
};

function SellerMark({ name, logoUrl }: Props) {
  return (
    <span
      // It's beside the name, and says nothing more.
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
