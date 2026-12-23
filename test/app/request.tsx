import { render } from "@testing-library/react";
import { createTranslator, NextIntlClientProvider } from "next-intl";
import { addressHeader, urlHeader } from "@/platform/i18n/address";
import { type Language, languageHeader } from "@/platform/i18n/language";

/**
 * A page's test mocks `next/headers` and next-intl's server entry with these:
 *
 *   vi.mock("next/headers", async () => (await import("./request")).nextHeaders);
 *   vi.mock("next-intl/server", async () => (await import("./request")).nextIntlServer);
 */
const request = { headers: new Headers() };

/** The request's cookies, from its `Cookie` header, as `next/headers` reads them. */
function requestCookies() {
  const pairs = (request.headers.get("cookie") ?? "")
    .split(";")
    .map((pair) => pair.trim().split("="))
    .filter(([name]) => name);
  return new Map(pairs.map(([name, ...value]) => [name, value.join("=")]));
}

const nextHeaders = {
  headers: async () => request.headers,
  cookies: async () => ({
    get: (name: string) => {
      const value = requestCookies().get(name);
      return value === undefined ? undefined : { name, value };
    },
  }),
};

async function configOfRequest() {
  // Imported when called: i18n.ts imports the mocks this file answers.
  const { default: requestConfig } = await import("@/app/i18n");
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- a required parameter, unused by i18n.ts
  return requestConfig({ requestLocale: Promise.resolve(undefined) });
}

// next-intl's server entry refuses outside a Server Component: its calls are answered from i18n.ts's
// config for the request, as on the server.
const nextIntlServer = {
  getRequestConfig: <Config,>(config: Config) => config,
  getLocale: async () => (await configOfRequest()).locale,
  getTranslations: async (namespace: string) => {
    const { locale, messages } = await configOfRequest();
    if (!messages) throw new Error("i18n.ts gave no messages");
    return createTranslator({ locale, messages, namespace });
  },
};

function requestFor(
  address: string,
  language: Language = "pt",
  url = `/${address}`,
  cookie?: string,
) {
  request.headers = new Headers({
    [addressHeader]: address,
    [languageHeader]: language,
    [urlHeader]: url,
    ...(cookie && { cookie }),
  });
}

async function renderPage(page: () => Promise<React.ReactNode>) {
  const { locale, messages } = await configOfRequest();
  const rendered = await page();
  render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      {rendered}
    </NextIntlClientProvider>,
  );
}

export { nextHeaders, nextIntlServer, renderPage, request, requestFor };
