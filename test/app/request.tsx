import { render } from "@testing-library/react";
import { createTranslator, NextIntlClientProvider } from "next-intl";
import { addressHeader, urlHeader } from "@/platform/i18n/address";
import { type Language, languageHeader } from "@/platform/i18n/language";

/**
 * The request a page's test renders for, and what `next/headers` and next-intl's server entry
 * answer for it, as on the server. A test file mocks both with these:
 *
 *   vi.mock("next/headers", async () => (await import("./request")).nextHeaders);
 *   vi.mock("next-intl/server", async () => (await import("./request")).nextIntlServer);
 */
const request = { headers: new Headers() };

const nextHeaders = { headers: async () => request.headers };

/**
 * i18n.ts's config for the request; it reads no locale from next-intl, which still requires one.
 * Imported when called: i18n.ts imports the mocks this file answers.
 */
async function configOfRequest() {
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

/**
 * A request for a seller's page, at their address, in the language asked, with the headers the
 * proxy passes: the address, the language asked and the path with its query, `/{address}` unless
 * given.
 */
function requestFor(address: string, language: Language = "pt", url = `/${address}`) {
  request.headers = new Headers({
    [addressHeader]: address,
    [languageHeader]: language,
    [urlHeader]: url,
  });
}

/** Renders a page as a request for it would: in the language i18n.ts picks, with its messages. */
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
