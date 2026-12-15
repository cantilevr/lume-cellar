import { getTranslations } from "next-intl/server";
import { PageMessage } from "@/ui/page-message";

export default async function NotFound() {
  const t = await getTranslations();
  return <PageMessage title={t("pageNotFound")} />;
}
