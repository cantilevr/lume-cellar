import { Wine as WineIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { SellerIntro } from "./seller-intro";
import { WineCard } from "./wine-card";
import type { Wine } from "@/features/catalogue/model/wine";
import { type Seller, sellerPath } from "@/features/shop";
import { CardGrid } from "@/ui/card-grid";
import { EmptyState } from "@/ui/empty-state";

/** How many cards load their photo at once: the first screen, and one more. */
const eagerCards = 8;

type Props = {
  /** The seller's address, which their wines' pages are under. */
  address: string;
  seller: Seller;
  contactLink: string | undefined;
  wines: Wine[];
};

/** A seller's catalogue, under their header: who they are, and their published wines. */
function Catalogue({ address, seller, contactLink, wines }: Props) {
  const t = useTranslations("catalogue");
  const language = useLocale();
  return (
    <>
      <SellerIntro seller={seller} contactLink={contactLink} />
      {wines.length === 0 ? (
        <EmptyState
          icon={<WineIcon />}
          title={t("emptyTitle")}
          description={t("emptyBody", { seller: seller.name })}
        />
      ) : (
        <CardGrid>
          {wines.map((wine, index) => (
            <WineCard
              key={wine.id}
              href={sellerPath(seller, language, `/${address}/${wine.id}`)}
              wine={wine}
              eager={index < eagerCards}
            />
          ))}
        </CardGrid>
      )}
    </>
  );
}

export { Catalogue };
