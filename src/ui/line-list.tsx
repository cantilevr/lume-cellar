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
  // Under the title and the price: the cart's stepper and Remove.
  actions?: React.ReactNode;
};

function LineItem({ href, photoUrl, title, detail, price, actions }: ItemProps) {
  return (
    <li className="flex gap-3 p-3">
      {/* For the pointer alone: the title's link says the same, once, to a screen reader. */}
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
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col">
            <Link href={href} className="truncate text-sm font-medium hover:underline">
              {title}
            </Link>
            <span className="text-xs text-muted-foreground">{detail}</span>
          </div>
          <span className="text-sm font-medium tabular-nums">{price}</span>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </li>
  );
}

export { LineItem, LineList };
