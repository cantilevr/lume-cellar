import { SearchX } from "lucide-react";
import { useTranslations } from "next-intl";
import { PageHead } from "@/ui/page-head";
import { PageMessage } from "@/ui/page-message";

function CatalogueNotFound() {
  const t = useTranslations("shop");
  return (
    <>
      <PageHead title={t("catalogueNotFound")} noindex={false} />
      <PageMessage icon={<SearchX />} title={t("catalogueNotFound")} description={t("checkLink")} />
    </>
  );
}

export { CatalogueNotFound };
