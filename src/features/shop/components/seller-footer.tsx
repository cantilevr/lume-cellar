import { useLocale, useTranslations } from "next-intl";
import { SiteFooter } from "@/ui/site-footer";

const SITE = "https://lumeserve.com";

function SellerFooter() {
  const t = useTranslations("shop");
  const language = useLocale();

  return (
    <SiteFooter
      madeWith={{ label: t("madeWith"), href: `${SITE}/${language}/` }}
      privacy={{ label: t("privacy"), href: `${SITE}/${language}/privacy` }}
      notice={t("minors")}
    />
  );
}

export { SellerFooter };
