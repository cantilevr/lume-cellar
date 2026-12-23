import { createTranslator } from "next-intl";
import { catalogueMessages } from "./messages";
import { mainLanguageOf, type Seller, whatsAppLink } from "@/features/shop";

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
