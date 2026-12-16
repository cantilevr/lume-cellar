import { useTranslations } from "next-intl";
import type { Seller } from "@/features/shop";
import { PageIntro } from "@/ui/page-intro";
import { WhatsAppButton } from "@/ui/whatsapp-button";

type Props = {
  seller: Seller;
  /** "Contact on WhatsApp"'s link; none for a seller without WhatsApp. */
  contactLink: string | undefined;
};

/** The seller's name as the page's title, and "Contact on WhatsApp". */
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
