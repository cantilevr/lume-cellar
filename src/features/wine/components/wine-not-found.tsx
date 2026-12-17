import { Wine as WineIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/ui/button-link";
import { Message } from "@/ui/message";
import { PageHead } from "@/ui/page-head";

type Props = {
  catalogueHref: string;
};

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
