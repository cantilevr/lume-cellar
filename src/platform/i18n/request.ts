import { headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { languageAsked } from "./language";
import { messages } from "./messages";

export default getRequestConfig(async () => {
  const language = languageAsked((await headers()).get("accept-language"));
  return { locale: language, messages: messages[language] };
});
