import { headers } from "next/headers";
import type {} from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { cartMessages } from "@/features/cart";
import { catalogueMessages } from "@/features/catalogue";
import { getSeller, pageLanguageOf, shopMessages } from "@/features/shop";
import { wineMessages } from "@/features/wine";
import { ADDRESS_HEADER } from "@/platform/i18n/address";
import { type Language, LANGUAGE_HEADER, languageNamed } from "@/platform/i18n/language";
import { messages } from "@/platform/i18n/messages";

export default getRequestConfig(async () => {
  const language = await pageLanguage(await headers());
  return { locale: language, messages: messagesIn(language) };
});

async function pageLanguage(requestHeaders: Headers): Promise<Language> {
  const asked = languageNamed(requestHeaders.get(LANGUAGE_HEADER)) ?? "pt";
  const address = requestHeaders.get(ADDRESS_HEADER);
  if (!address) return asked;

  try {
    const seller = await getSeller(address);
    return seller ? pageLanguageOf(seller, asked) : asked;
  } catch {
    // No answer: the shop's layout throws it again, for the error page.
    return asked;
  }
}

function messagesIn(language: Language) {
  return {
    ...messages[language],
    shop: shopMessages[language],
    catalogue: catalogueMessages[language],
    wine: wineMessages[language],
    cart: cartMessages[language],
  };
}

declare module "next-intl" {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- module augmentation merges only an interface
  interface AppConfig {
    Locale: Language;
    Messages: ReturnType<typeof messagesIn>;
  }
}
