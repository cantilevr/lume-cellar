import { BottleWine } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type Props = {
  children: React.ReactNode;
};

function LineList({ children }: Props) {
  return <ul className="flex flex-col divide-y rounded-lg border">{children}</ul>;
}

type ItemProps = {
  href: string;
  photoUrl: string | null;
  title: string;
  detail: string;
  price: string;
};

/**
 * A line: its photo and title, each a link to it, a detail under the title, and its price. The
 * photo's link is for the pointer alone: the title's says the same, once, to a screen reader.
 */
function LineItem({ href, photoUrl, title, detail, price }: ItemProps) {
  return (
    <li className="flex gap-3 p-3">
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted"
      >
        {photoUrl ? (
          <Image src={photoUrl} alt="" fill sizes="64px" className="object-contain" />
        ) : (
          <BottleWine aria-hidden className="size-6 text-muted-foreground" />
        )}
      </Link>
      <div className="flex min-w-0 flex-1 items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col">
          <Link href={href} className="truncate text-sm font-medium hover:underline">
            {title}
          </Link>
          <span className="text-xs text-muted-foreground">{detail}</span>
        </div>
        <span className="text-sm font-medium tabular-nums">{price}</span>
      </div>
    </li>
  );
}

export { LineItem, LineList };
