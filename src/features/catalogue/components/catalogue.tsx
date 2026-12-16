import { SearchX, Wine as WineIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { SellerIntro } from "./seller-intro";
import { WineCard } from "./wine-card";
import { WineFilters } from "./wine-filters";
import { type Filters, hasFilters } from "@/features/catalogue/model/filters";
import type { Wine } from "@/features/catalogue/model/wine";
import { type Seller, sellerPath } from "@/features/shop";
import { ButtonLink } from "@/ui/button-link";
import { CardGrid } from "@/ui/card-grid";
import { EmptyState } from "@/ui/empty-state";

/** How many cards load their photo at once: the first screen, and one more. */
const eagerCards = 8;

type Props = {
  /** The seller's address, which their wines' pages are under. */
  address: string;
  seller: Seller;
  contactLink: string | undefined;
  /** The filters in the address, which `wines` match. */
  filters: Filters;
  wines: Wine[];
};

/**
 * A seller's catalogue, under their header: who they are, the filters, and their published wines
 * that match them. A seller with none published has no filters, since there's nothing to narrow.
 */
function Catalogue({ address, seller, contactLink, filters, wines }: Props) {
  const t = useTranslations("catalogue");
  const language = useLocale();
  const filtered = hasFilters(filters);
  return (
    <>
      <SellerIntro seller={seller} contactLink={contactLink} />
      {(filtered || wines.length > 0) && (
        <WineFilters address={address} seller={seller} language={language} filters={filters} />
      )}
      {wines.length === 0 && filtered ? (
        <EmptyState
          icon={<SearchX />}
          title={t("noMatch")}
          action={
            <ButtonLink href={sellerPath(seller, language, `/${address}`)}>
              {t("clearFilters")}
            </ButtonLink>
          }
        />
      ) : wines.length === 0 ? (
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
