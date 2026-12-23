import { useTranslations } from "next-intl";
import { type Filters, hasFilters } from "@/features/catalogue/model/filters";
import { langParam, type Seller } from "@/features/shop";
import type { Language } from "@/platform/i18n/language";
import { FilterBar } from "@/ui/filter-bar";

type Props = {
  address: string;
  seller: Seller;
  language: Language;
  filters: Filters;
  catalogueHref: string;
};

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
