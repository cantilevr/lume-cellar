import { headers } from "next/headers";
import type {} from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { getSeller, mainLanguageOf, shopMessages } from "@/features/shop";
import { addressHeader } from "@/platform/i18n/address";
import { type Language, languageAsked } from "@/platform/i18n/language";
import { messages } from "@/platform/i18n/messages";

export default getRequestConfig(async () => {
  const language = await pageLanguage(await headers());
  return { locale: language, messages: messagesIn(language) };
});

/** The seller's main language on a seller's page; otherwise, or with no answer, the language asked. */
async function pageLanguage(requestHeaders: Headers): Promise<Language> {
  const asked = languageAsked(requestHeaders.get("accept-language"));
  const address = requestHeaders.get(addressHeader);
  if (!address) return asked;
  try {
    return mainLanguageOf(await getSeller(address));
  } catch {
    return asked;
  }
}

function messagesIn(language: Language) {
  return { ...messages[language], shop: shopMessages[language] };
}

declare module "next-intl" {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- module augmentation merges only an interface
  interface AppConfig {
    Locale: Language;
    Messages: ReturnType<typeof messagesIn>;
  }
}
