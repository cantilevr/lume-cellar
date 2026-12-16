import { SearchX, Wine as WineIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { MoreWines } from "./more-wines";
import { SellerIntro } from "./seller-intro";
import { WineCard } from "./wine-card";
import { WineFilters } from "./wine-filters";
import { winePath } from "@/features/catalogue/model/address";
import { type Filters, hasFilters } from "@/features/catalogue/model/filters";
import type { WinePage } from "@/features/catalogue/model/wine";
import { langParam, type Seller, sellerPath } from "@/features/shop";
import type { Language } from "@/platform/i18n/language";
import { ButtonLink } from "@/ui/button-link";
import { EmptyState } from "@/ui/empty-state";

/** How many cards load their photo at once: the first screen, and one more. */
const eagerCards = 8;

type Props = {
  /** The seller's address, which their wines' pages are under. */
  address: string;
  seller: Seller;
  contactLink: string | undefined;
  /** The filters in the address, which `page`'s wines match. */
  filters: Filters;
  /** The page's wines, the first 24 or the 24 after `?after=`, and the cursor to the next. */
  page: WinePage;
  /** The Server Action `moreWines`, for the grid to load the next wines with. */
  moreWines: (
    address: string,
    filters: Filters,
    language: Language,
    after: string,
  ) => Promise<WinePage>;
};

/**
 * A seller's catalogue, under their header: who they are, the filters, and their published wines
 * that match them, more loading as the buyer scrolls. A seller with none published has no filters,
 * since there's nothing to narrow, and says so whatever the address asks.
 */
function Catalogue({ address, seller, contactLink, filters, page, moreWines }: Props) {
  const t = useTranslations("catalogue");
  const language = useLocale();
  const lang = langParam(seller, language);
  const { wines } = page;
  const none =
    seller.filters.producers.length === 0 || (wines.length === 0 && !hasFilters(filters));
  const catalogueHref = sellerPath(seller, language, `/${address}`);
  return (
    <>
      <SellerIntro seller={seller} contactLink={contactLink} />
      {!none && (
        <WineFilters
          address={address}
          seller={seller}
          language={language}
          filters={filters}
          catalogueHref={catalogueHref}
        />
      )}
      {none ? (
        <EmptyState
          icon={<WineIcon />}
          title={t("emptyTitle")}
          description={t("emptyBody", { seller: seller.name })}
        />
      ) : wines.length === 0 ? (
        <EmptyState
          icon={<SearchX />}
          title={t("noMatch")}
          action={<ButtonLink href={catalogueHref}>{t("clearFilters")}</ButtonLink>}
        />
      ) : (
        <MoreWines
          // A filter's change starts again from its first 24.
          key={new URLSearchParams(filters).toString()}
          address={address}
          filters={filters}
          language={language}
          lang={lang}
          next={page.next}
          load={moreWines}
          words={{
            moreWines: t("moreWines"),
            loadingMore: t("loadingMore"),
            loadMoreFailed: t("loadMoreFailed"),
            tryAgain: t("tryAgain"),
          }}
        >
          {wines.map((wine, index) => (
            <WineCard
              key={wine.id}
              href={winePath(address, wine.id, lang)}
              wine={wine}
              eager={index < eagerCards}
            />
          ))}
        </MoreWines>
      )}
    </>
  );
}

export { Catalogue };
