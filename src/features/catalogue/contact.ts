import { createTranslator } from "next-intl";
import { catalogueMessages } from "./messages";
import { mainLanguageOf, type Seller, whatsAppLink } from "@/features/shop";

/**
 * "Contact on WhatsApp"'s link: a message to the seller in their main language, whatever the
 * page's; none for a seller without WhatsApp. Built here, not in a component, since it reads the
 * feature's messages in a language that isn't the page's.
 */
function contactLink(seller: Seller) {
  if (!seller.whatsapp) return undefined;
  const language = mainLanguageOf(seller);
  const t = createTranslator({
    locale: language,
    messages: { catalogue: catalogueMessages[language] },
    namespace: "catalogue",
  });
  return whatsAppLink(seller.whatsapp, t("contactMessage", { seller: seller.name }));
}

export { contactLink };
