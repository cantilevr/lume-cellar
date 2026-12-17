import { useLocale, useTranslations } from "next-intl";
import { LanguageChoice } from "./language-choice";
import type { Seller } from "@/features/shop/model/seller";
import { SiteHeader } from "@/ui/site-header";

type Props = {
  seller: Seller;
};

function SellerHeader({ seller }: Props) {
  const t = useTranslations("shop");
  const language = useLocale();
  return (
    <SiteHeader
      name={seller.name}
      logoUrl={seller.logoUrl}
      language={
        seller.languages.length > 1 && <LanguageChoice label={t("language")} language={language} />
      }
    />
  );
}

export { SellerHeader };
