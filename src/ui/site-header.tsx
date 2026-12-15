import { SellerMark } from "@/ui/seller-mark";

type Props = {
  name: string;
  logoUrl: string | null;
};

/** The bar on a seller's every page: their logo or initials, and their name. */
function SiteHeader({ name, logoUrl }: Props) {
  return (
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 md:px-8 md:py-4">
        <SellerMark name={name} logoUrl={logoUrl} />
        <span className="flex-1 truncate font-semibold">{name}</span>
      </div>
    </header>
  );
}

export { SiteHeader };
