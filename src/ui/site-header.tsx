import { cn } from "cn";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/ui/button";
import { SellerMark } from "@/ui/seller-mark";

type Cart = {
  href: string;
  /** "Cart", beside the icon from `md`. */
  label: string;
  /** The link's name, which says the count as the badge shows it: "Cart, 6", "Cart, 99+". */
  name: string;
  /** None when it couldn't be read. */
  count: number | undefined;
};

type Props = {
  name: string;
  logoUrl: string | null;
  language?: React.ReactNode;
  /** None for a seller without WhatsApp. */
  cart?: Cart;
};

function SiteHeader({ name, logoUrl, language, cart }: Props) {
  return (
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 md:px-8 md:py-4">
        <SellerMark name={name} logoUrl={logoUrl} />
        <span className="flex-1 truncate font-semibold">{name}</span>
        {language}
        {cart && <CartLink {...cart} />}
      </div>
    </header>
  );
}

/** A count as the badge shows it, "99+" above 99, so the link's name can say what's seen. */
function shownCount(count: number) {
  return count > 99 ? "99+" : String(count);
}

/** The icon alone on phones, "Cart" beside it from `md`, and a badge of the count, none at 0. */
function CartLink({ href, label, name, count }: Cart) {
  return (
    <Link
      href={href}
      aria-label={name}
      className={cn(buttonVariants({ variant: "outline" }), "relative min-w-(--control-height)")}
    >
      <ShoppingCart aria-hidden data-icon="inline-start" />
      <span className="hidden md:inline">{label}</span>
      {count !== undefined && count > 0 && (
        <>
          {/* A word of its own, not "Cart6", so the visible text is in the name: "Cart, 6". */}{" "}
          <span
            aria-hidden
            className="absolute -top-1.5 -right-1.5 flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs text-primary-foreground tabular-nums"
          >
            {shownCount(count)}
          </span>
        </>
      )}
    </Link>
  );
}

export { shownCount, SiteHeader };
