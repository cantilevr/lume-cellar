import { SearchX } from "lucide-react";
import { useTranslations } from "next-intl";
import { PageHead } from "@/ui/page-head";
import { PageMessage } from "@/ui/page-message";

/** An address no seller has, or a seller with Cellar off: no header, in the language asked. */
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
