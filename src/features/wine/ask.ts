import { createTranslator } from "next-intl";
import { wineMessages } from "./messages";
import { fullNameOf, type Wine } from "./model/wine";
import { mainLanguageOf, type Seller, whatsAppLink } from "@/features/shop";

/**
 * "Ask on WhatsApp"'s link: a message about the wine to the seller, in their main language,
 * whatever the page's, naming the wine as the page does, since a name is rarely translated; none for
 * a seller without WhatsApp. Built here, not in a component, as `catalogue`'s `contact.ts` is.
 */
function askLink(seller: Seller, wine: Wine) {
  if (!seller.whatsapp) return undefined;
  const language = mainLanguageOf(seller);
  const t = createTranslator({
    locale: language,
    messages: { wine: wineMessages[language] },
    namespace: "wine",
  });
  return whatsAppLink(
    seller.whatsapp,
    t("askMessage", { seller: seller.name, wine: fullNameOf(wine) }),
  );
}

export { askLink };
