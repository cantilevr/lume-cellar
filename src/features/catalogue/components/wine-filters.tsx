import { useTranslations } from "next-intl";
import { type Filters, hasFilters } from "@/features/catalogue/model/filters";
import { langParam, type Seller } from "@/features/shop";
import type { Language } from "@/platform/i18n/language";
import { FilterBar } from "@/ui/filter-bar";

type Props = {
  /** The seller's address: the catalogue the form goes to. */
  address: string;
  seller: Seller;
  /** The page's language, kept as `?lang=` when it isn't the seller's main one. */
  language: Language;
  filters: Filters;
  /** The catalogue without filters, in the page's language: "Clear filters". */
  catalogueHref: string;
};

/**
 * Producer, region and grape, each a select of the seller's values, with "All" first, and "Clear
 * filters" while one is set.
 */
function WineFilters({ address, seller, language, filters, catalogueHref }: Props) {
  const lang = langParam(seller, language);
  const t = useTranslations("catalogue");
  const { producers, regions, grapes } = seller.filters;
  return (
    <FilterBar
      action={`/${address}`}
      hidden={lang ? { lang } : {}}
      filters={[
        { name: "producer", label: t("producer"), values: producers, value: filters.producer },
        { name: "region", label: t("region"), values: regions, value: filters.region },
        { name: "grape", label: t("grape"), values: grapes, value: filters.grape },
      ]}
      all={t("all")}
      apply={t("apply")}
      clear={hasFilters(filters) ? { href: catalogueHref, label: t("clearFilters") } : undefined}
    />
  );
}

export { WineFilters };
