import { createTranslator } from "next-intl";
import { cartMessages } from "./messages";
import type { Cart } from "./model/cart";
import { mainLanguageOf, type Seller } from "@/features/shop";
import { fullNameOf, offerSizeOf, wineMessages } from "@/features/wine";

function orderMessageOf(seller: Seller, cart: Cart) {
  // Written to the seller, so wholly in their language: the cart given is read in it too.
  const language = mainLanguageOf(seller);
  const t = createTranslator({
    locale: language,
    messages: { cart: cartMessages[language] },
    namespace: "cart",
  });
  const wineWords = createTranslator({
    locale: language,
    messages: { wine: wineMessages[language] },
    namespace: "wine",
  });

  const lines = cart.lines.map(
    ({ wine, offer, quantity }) =>
      `- ${quantity} x ${fullNameOf(wine)}, ${offerSizeOf(offer, language, wineWords)}`,
  );
  return [t("messageIntro", { seller: seller.name }), ...lines].join("\n");
}

export { orderMessageOf };
