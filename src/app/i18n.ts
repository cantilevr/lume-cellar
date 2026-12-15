import { headers } from "next/headers";
import type {} from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { type Language, languageAsked } from "@/platform/i18n/language";
import platformEn from "@/platform/i18n/messages/en.json";
import platformPt from "@/platform/i18n/messages/pt.json";

const pt = { ...platformPt };
const en = { ...platformEn };

type Messages = typeof pt;

const messages: Record<Language, Messages> = {
  pt: pt satisfies typeof en,
  en,
};

export default getRequestConfig(async () => {
  const language = languageAsked((await headers()).get("accept-language"));
  return { locale: language, messages: messages[language] };
});

declare module "next-intl" {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- module augmentation merges only an interface
  interface AppConfig {
    Locale: Language;
    Messages: Messages;
  }
}
