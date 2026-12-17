import { useTranslations } from "next-intl";
import type { Seller } from "@/features/shop";
import { PageIntro } from "@/ui/page-intro";
import { WhatsAppButton } from "@/ui/whatsapp-button";

type Props = {
  seller: Seller;
  contactLink: string | undefined;
};

function SellerIntro({ seller, contactLink }: Props) {
  const t = useTranslations("catalogue");
  return (
    <PageIntro
      title={seller.name}
      action={contactLink && <WhatsAppButton href={contactLink}>{t("contact")}</WhatsAppButton>}
    />
  );
}

export { SellerIntro };
