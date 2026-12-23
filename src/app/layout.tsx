import type { Metadata } from "next";
import { headers } from "next/headers";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { htmlLangOf } from "@/platform/i18n/language";
import { REQUEST_ID_HEADER } from "@/platform/observability/request";
import { SentryInit } from "@/platform/observability/sentry-init";
import { sentrySettings } from "@/platform/observability/sentry-settings";
import { Document } from "@/ui/document";

type Props = {
  children: React.ReactNode;
};

export function generateMetadata(): Metadata {
  return { metadataBase: process.env.SITE_URL };
}

export default async function RootLayout({ children }: Props) {
  const requestId = (await headers()).get(REQUEST_ID_HEADER) ?? "";
  const { errorTitle, errorBody, tryAgain } = await getMessages();

  return (
    <Document lang={htmlLangOf(await getLocale())}>
      <SentryInit settings={sentrySettings()} requestId={requestId} />
      <NextIntlClientProvider messages={{ errorTitle, errorBody, tryAgain }}>
        {children}
      </NextIntlClientProvider>
    </Document>
  );
}
