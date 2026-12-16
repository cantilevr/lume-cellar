import { headers } from "next/headers";
import type {} from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { catalogueMessages } from "@/features/catalogue";
import { getSeller, pageLanguageOf, shopMessages } from "@/features/shop";
import { wineMessages } from "@/features/wine";
import { addressHeader } from "@/platform/i18n/address";
import { type Language, languageHeader, languageNamed } from "@/platform/i18n/language";
import { messages } from "@/platform/i18n/messages";

export default getRequestConfig(async () => {
  const language = await pageLanguage(await headers());
  return { locale: language, messages: messagesIn(language) };
});

/**
 * On a seller's page, the language asked, the proxy's, when the seller has it, otherwise the
 * seller's main one; otherwise the language asked: no seller at the address, or no answer, whose
 * error the shop's layout throws again for the error page.
 */
async function pageLanguage(requestHeaders: Headers): Promise<Language> {
  const asked = languageNamed(requestHeaders.get(languageHeader)) ?? "pt";
  const address = requestHeaders.get(addressHeader);
  if (!address) return asked;
  try {
    const seller = await getSeller(address);
    return seller ? pageLanguageOf(seller, asked) : asked;
  } catch {
    return asked;
  }
}

function messagesIn(language: Language) {
  return {
    ...messages[language],
    shop: shopMessages[language],
    catalogue: catalogueMessages[language],
    wine: wineMessages[language],
  };
}

declare module "next-intl" {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- module augmentation merges only an interface
  interface AppConfig {
    Locale: Language;
    Messages: ReturnType<typeof messagesIn>;
  }
}
