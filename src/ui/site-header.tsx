import { SellerMark } from "@/ui/seller-mark";

type Props = {
  name: string;
  logoUrl: string | null;
  /** The language switch, on the right; none for a seller with one language. */
  language?: React.ReactNode;
};

/** The bar on a seller's every page: their logo or initials, their name, and the language. */
function SiteHeader({ name, logoUrl, language }: Props) {
  return (
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-3 md:px-8 md:py-4">
        <SellerMark name={name} logoUrl={logoUrl} />
        <span className="flex-1 truncate font-semibold">{name}</span>
        {language}
      </div>
    </header>
  );
}

export { SiteHeader };
