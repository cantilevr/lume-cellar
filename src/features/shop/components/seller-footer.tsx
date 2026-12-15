import { useLocale, useTranslations } from "next-intl";
import { SiteFooter } from "@/ui/site-footer";

const site = "https://lumeserve.com";

/** "Made with lume" and "Privacy", to lume's site in the page's language, and the notice on minors. */
function SellerFooter() {
  const t = useTranslations("shop");
  const language = useLocale();
  return (
    <SiteFooter
      madeWith={{ label: t("madeWith"), href: `${site}/${language}/` }}
      privacy={{ label: t("privacy"), href: `${site}/${language}/privacy` }}
      notice={t("minors")}
    />
  );
}

export { SellerFooter };
