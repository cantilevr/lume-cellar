import { Wine as WineIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/ui/button-link";
import { Message } from "@/ui/message";
import { PageHead } from "@/ui/page-head";

type Props = {
  /** The seller's catalogue, which "See the catalogue" opens. */
  catalogueHref: string;
};

/** A wine that isn't published, isn't the seller's, or whose id isn't one: under the seller's header. */
function WineNotFound({ catalogueHref }: Props) {
  const t = useTranslations("wine");
  return (
    <>
      <PageHead title={t("wineGone")} noindex={false} />
      <Message
        icon={<WineIcon />}
        title={t("wineGone")}
        action={<ButtonLink href={catalogueHref}>{t("seeCatalogue")}</ButtonLink>}
      />
    </>
  );
}

export { WineNotFound };
