import type { Metadata } from "next";
import { headers } from "next/headers";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { htmlLangOf } from "@/platform/i18n/language";
import { requestIdHeader } from "@/platform/observability/request";
import { SentryInit } from "@/platform/observability/sentry-init";
import { sentrySettings } from "@/platform/observability/sentry-settings";
import { Document } from "@/ui/document";

type Props = {
  children: React.ReactNode;
};

/**
 * The address pages are served at, `SITE_URL`, read on the server as it renders: what makes a page's
 * canonical address and its alternates absolute (see `patterns/search.md`).
 */
export function generateMetadata(): Metadata {
  return { metadataBase: process.env.SITE_URL };
}

export default async function RootLayout({ children }: Props) {
  const requestId = (await headers()).get(requestIdHeader) ?? "";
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
