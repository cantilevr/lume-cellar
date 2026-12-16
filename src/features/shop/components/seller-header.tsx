import { useLocale, useTranslations } from "next-intl";
import type { Seller } from "@/features/shop/model/seller";
import { choiceUrl } from "@/platform/i18n/address";
import { LanguageSwitch } from "@/ui/language-switch";
import { SiteHeader } from "@/ui/site-header";

type Props = {
  seller: Seller;
  /** The page's path and query, which the switch's links keep. */
  url: string;
};

/** The seller's logo and name, and, when they write in two languages, PT and EN. */
function SellerHeader({ seller, url }: Props) {
  const t = useTranslations("shop");
  const language = useLocale();
  const choices = (["pt", "en"] as const).map((choice) => ({
    label: choice.toUpperCase(),
    href: choiceUrl(url, choice),
    current: choice === language,
  }));
  return (
    <SiteHeader
      name={seller.name}
      logoUrl={seller.logoUrl}
      language={
        seller.languages.length > 1 && <LanguageSwitch label={t("language")} choices={choices} />
      }
    />
  );
}

export { SellerHeader };
