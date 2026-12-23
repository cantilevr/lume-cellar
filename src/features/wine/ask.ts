import { createTranslator } from "next-intl";
import { wineMessages } from "./messages";
import { fullNameOf, type Wine } from "./model/wine";
import { mainLanguageOf, type Seller, whatsAppLink } from "@/features/shop";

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
