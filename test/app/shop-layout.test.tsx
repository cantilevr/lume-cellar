// @vitest-environment jsdom
import { configure } from "@cantilevr/lume-api-client";
import { cleanup, render, screen, within } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answer, api, apiUrl, refuse, useApi } from "../api";
import { aSeller } from "../builders/seller";
import ShopLayout from "@/app/[address]/(shop)/layout";
import CatalogueNotFound from "@/app/[address]/not-found";
import requestConfig from "@/app/i18n";
import { apiSettings } from "@/platform/api/client";
import { addressHeader, urlHeader } from "@/platform/i18n/address";
import { type Language, languageHeader } from "@/platform/i18n/language";

const request = vi.hoisted(() => ({ headers: new Headers() }));
vi.mock("next/headers", () => ({ headers: async () => request.headers }));
// The browser's address, which the language switch reads: the request's, as on a first load.
vi.mock("next/navigation", async (importOriginal) => {
  const browserUrl = () => new URL(request.headers.get(urlHeader) ?? "/", "http://localhost");
  return {
    ...(await importOriginal<typeof import("next/navigation")>()),
    usePathname: () => browserUrl().pathname,
    useSearchParams: () => browserUrl().searchParams,
  };
});
// Outside a Server Component, next-intl's server entry refuses; on the server it's the identity.
vi.mock("next-intl/server", () => ({ getRequestConfig: <Config,>(config: Config) => config }));

useApi();

beforeEach(() => {
  request.headers = new Headers();
});

afterEach(cleanup);

/** i18n.ts's config for the request; it reads no locale from next-intl, which still requires one. */
function configOfRequest() {
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- a required parameter, unused by i18n.ts
  return requestConfig({ requestLocale: Promise.resolve(undefined) });
}

/** A request at an address, with the headers the proxy passes: the language asked and the URL. */
function requestAt(address: string, language: Language = "pt", url = `/${address}`) {
  request.headers = new Headers({
    [addressHeader]: address,
    [languageHeader]: language,
    [urlHeader]: url,
  });
}

/** Renders a seller's page as a request for it would: its language from i18n.ts, then the layout. */
async function openSellerPage(address: string, language: Language = "pt", url?: string) {
  requestAt(address, language, url);
  const { locale, messages } = await configOfRequest();
  const page = await ShopLayout({ params: Promise.resolve({ address }), children: null });
  render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      {page}
    </NextIntlClientProvider>,
  );
  return locale;
}

describe("a seller's header", () => {
  it("shows the seller's logo and name", async () => {
    const logoUrl = "https://files.lumeserve.com/accounts/1/logo.png";
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ logoUrl })));

    await openSellerPage("casa-ferreira");

    const header = screen.getByRole("banner");
    expect(header.textContent).toContain("Casa Ferreira");
    const logo = header.querySelector("img");
    expect(logo?.getAttribute("src")).toContain(encodeURIComponent(logoUrl));
    expect(logo?.getAttribute("alt")).toBe("");
    expect(logo?.getAttribute("loading")).not.toBe("lazy");
  });

  it("shows the seller's initials without a logo", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ logoUrl: null })));

    await openSellerPage("casa-ferreira");

    const header = screen.getByRole("banner");
    expect(header.querySelector("img")).toBeNull();
    expect(within(header).getByText("CF")).toBeDefined();
    expect(within(header).getByText("Casa Ferreira")).toBeDefined();
  });
});

describe("the language switch", () => {
  it("shows PT and EN for a seller with two languages, the page's marked", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ languages: ["pt", "en"] })));

    await openSellerPage("quinta-x", "en");

    const languages = within(screen.getByRole("banner")).getByRole("navigation", {
      name: "Language",
    });
    const [pt, en] = within(languages).getAllByRole("link");
    expect(pt?.textContent).toBe("PT");
    expect(en?.textContent).toBe("EN");
    expect(pt?.getAttribute("aria-current")).toBeNull();
    expect(en?.getAttribute("aria-current")).toBe("true");
    for (const link of [pt, en]) expect(link?.getAttribute("rel")).toBe("nofollow");
  });

  it("links each to the same address, with ?lang= and choose=1, keeping its query", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ languages: ["en", "pt"] })));

    await openSellerPage("quinta-x", "pt", "/quinta-x/0190a4c2?grape=Baga&lang=pt");

    const languages = screen.getByRole("navigation", { name: "Idioma" });
    expect(within(languages).getByRole("link", { name: "PT" }).getAttribute("href")).toBe(
      "/quinta-x/0190a4c2?grape=Baga&lang=pt&choose=1",
    );
    expect(within(languages).getByRole("link", { name: "EN" }).getAttribute("href")).toBe(
      "/quinta-x/0190a4c2?grape=Baga&lang=en&choose=1",
    );
  });

  for (const languages of [["pt"], ["en"]] as const) {
    it(`isn't there for a seller with ${languages[0]} alone`, async () => {
      api.use(answer("/cellar/sellers/quinta-x", aSeller({ languages: [...languages] })));

      await openSellerPage("quinta-x", "en");

      expect(screen.queryByRole("navigation")).toBeNull();
    });
  }
});

describe("a seller's footer", () => {
  it("links lume's site and its privacy policy, and says alcohol isn't sold to minors", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ languages: ["pt"] })));

    await openSellerPage("casa-ferreira");

    const footer = screen.getByRole("contentinfo");
    expect(screen.getByRole("link", { name: "Feito com lume" }).getAttribute("href")).toBe(
      "https://lumeserve.com/pt/",
    );
    expect(screen.getByRole("link", { name: "Privacidade" }).getAttribute("href")).toBe(
      "https://lumeserve.com/pt/privacy",
    );
    expect(footer.textContent).toContain(
      "Não é permitida a venda de bebidas alcoólicas a menores de 18 anos.",
    );
  });

  it("is in English, and links lume's English pages, on an English page", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ languages: ["pt", "en"] })));

    await openSellerPage("quinta-x", "en");

    expect(screen.getByRole("link", { name: "Made with lume" }).getAttribute("href")).toBe(
      "https://lumeserve.com/en/",
    );
    expect(screen.getByRole("link", { name: "Privacy" }).getAttribute("href")).toBe(
      "https://lumeserve.com/en/privacy",
    );
    expect(screen.getByRole("contentinfo").textContent).toContain(
      "Alcoholic drinks are not sold to anyone under 18.",
    );
  });
});

describe("a seller's page's language", () => {
  it("is the language asked when the seller has it", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ languages: ["pt", "en"] })));

    expect(await openSellerPage("quinta-x", "en")).toBe("en");
  });

  it("is the seller's main language when the seller hasn't the language asked", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ languages: ["en"] })));

    expect(await openSellerPage("quinta-x", "pt")).toBe("en");
  });

  it("is the language asked when the address is no seller's", async () => {
    api.use(refuse("/cellar/sellers/nobody", 404, "cellar.seller.not_found"));
    requestAt("nobody", "en");

    const { locale } = await configOfRequest();

    expect(locale).toBe("en");
  });

  it("is the language asked when the API doesn't answer, for the error page", async () => {
    api.use(refuse("/cellar/sellers/quinta-x", 500, "server.error"));
    requestAt("quinta-x", "en");

    const { locale } = await configOfRequest();

    expect(locale).toBe("en");
  });

  it("is the language asked on a page that isn't a seller's", async () => {
    request.headers = new Headers({ [languageHeader]: "en" });

    const { locale } = await configOfRequest();

    expect(locale).toBe("en");
  });
});

describe("?lang= for a language the seller hasn't", () => {
  it("redirects 307 to the same address without it, keeping the rest of the query", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ languages: ["pt"] })));
    requestAt("quinta-x", "en", "/quinta-x/0190a4c2?grape=Baga&lang=en");

    await expect(
      ShopLayout({ params: Promise.resolve({ address: "quinta-x" }), children: null }),
    ).rejects.toMatchObject({ digest: "NEXT_REDIRECT;replace;/quinta-x/0190a4c2?grape=Baga;307;" });
  });

  for (const lang of ["en", "fr"]) {
    it(`doesn't redirect ?lang=${lang}, which ${lang === "en" ? "the seller has" : "names neither language"}`, async () => {
      api.use(answer("/cellar/sellers/quinta-x", aSeller({ languages: ["pt", "en"] })));

      await openSellerPage("quinta-x", "en", `/quinta-x?lang=${lang}`);

      expect(screen.getByRole("banner")).toBeDefined();
    });
  }
});

/** Renders the catalogue's not-found page in the language i18n.ts picks for the request. */
async function openCatalogueNotFound(address: string, language: Language) {
  requestAt(address, language);
  const { locale, messages } = await configOfRequest();
  render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <CatalogueNotFound />
    </NextIntlClientProvider>,
  );
}

const notFound = { digest: "NEXT_HTTP_ERROR_FALLBACK;404" };

describe("an address no seller has, or a seller with Cellar off", () => {
  it("is the catalogue's not-found page, a 404", async () => {
    api.use(refuse("/cellar/sellers/nobody", 404, "cellar.seller.not_found"));

    await expect(
      ShopLayout({ params: Promise.resolve({ address: "nobody" }), children: null }),
    ).rejects.toMatchObject(notFound);
  });

  for (const { language, title, line } of [
    {
      language: "pt" as const,
      title: "Este catálogo não existe",
      line: "Confirme o link que recebeu.",
    },
    {
      language: "en" as const,
      title: "This catalogue doesn't exist",
      line: "Check the link you were sent.",
    },
  ]) {
    it(`says "${title}" in the language asked, ${language}`, async () => {
      api.use(refuse("/cellar/sellers/nobody", 404, "cellar.seller.not_found"));

      await openCatalogueNotFound("nobody", language);

      expect(screen.getByRole("heading", { level: 1, name: title })).toBeDefined();
      expect(screen.getByText(line)).toBeDefined();
    });
  }
});

describe("the API's failures", () => {
  function openLayout() {
    return ShopLayout({ params: Promise.resolve({ address: "quinta-x" }), children: null });
  }

  for (const [status, handler] of [
    [500, refuse("/cellar/sellers/quinta-x", 500, "server.error")],
    [
      503,
      http.get(`${apiUrl}/cellar/sellers/quinta-x`, () => new HttpResponse(null, { status: 503 })),
    ],
    [
      429,
      http.get(`${apiUrl}/cellar/sellers/quinta-x`, () => new HttpResponse(null, { status: 429 })),
    ],
  ] as const) {
    it(`throws a ${status} for the error page`, async () => {
      api.use(handler);

      const failure = await openLayout().catch((error: unknown) => error);

      expect(failure).toMatchObject({ status });
      expect(failure).not.toMatchObject(notFound);
    });
  }

  describe("with no answer", () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
      configure({ ...apiSettings, baseUrl: apiUrl });
    });

    afterEach(() => {
      vi.useRealTimers();
      configure({ ...apiSettings, baseUrl: apiUrl, retries: 0 });
    });

    it("throws after 10 seconds, retries included, for the error page", async () => {
      api.use(http.get(`${apiUrl}/cellar/sellers/quinta-x`, () => delay("infinite")));
      let failure: unknown;
      const opening = (async () => {
        try {
          await openLayout();
        } catch (error) {
          failure = error;
        }
      })();

      await vi.advanceTimersByTimeAsync(9_999);
      expect(failure).toBeUndefined();
      await vi.advanceTimersByTimeAsync(1);
      await opening;

      expect(failure).toMatchObject({ code: "client.api.unreachable" });
    });
  });
});
