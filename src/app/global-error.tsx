"use client";

import { NextIntlClientProvider } from "next-intl";
import { ErrorMessage } from "./error-message";
import { htmlLangOf, languageAccepted } from "@/platform/i18n/language";
import { messages } from "@/platform/i18n/messages";
import { Document } from "@/ui/document";

type Props = {
  error: unknown;
  retry: () => void;
};

/** The error page when the root layout itself fails, in the browser's language: no request to read. */
export default function GlobalError({ error, retry }: Props) {
  const language = languageAccepted(navigator.languages.join(","));
  return (
    <Document lang={htmlLangOf(language)}>
      <NextIntlClientProvider locale={language} messages={messages[language]}>
        <ErrorMessage error={error} retry={retry} />
      </NextIntlClientProvider>
    </Document>
  );
}
