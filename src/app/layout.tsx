import { headers } from "next/headers";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import { htmlLangOf } from "@/platform/i18n/language";
import { requestIdHeader } from "@/platform/observability/request";
import { sentrySettings } from "@/platform/observability/sentry";
import { SentryInit } from "@/platform/observability/sentry-init";
import { Document } from "@/ui/document";

type Props = {
  children: React.ReactNode;
};

export default async function RootLayout({ children }: Props) {
  const requestId = (await headers()).get(requestIdHeader) ?? "";
  return (
    <Document lang={htmlLangOf(await getLocale())}>
      <SentryInit settings={sentrySettings()} requestId={requestId} />
      <NextIntlClientProvider>{children}</NextIntlClientProvider>
    </Document>
  );
}
