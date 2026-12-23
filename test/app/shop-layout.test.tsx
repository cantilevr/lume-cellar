// @vitest-environment jsdom
import { configure, type OfferResponse, type PublicWineResponse } from "@cantilevr/lume-api-client";
import * as Sentry from "@sentry/nextjs";
import { cleanup, render, screen, within } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from "vitest";
import { answer, api, apiUrl, refuse, useApi } from "../api";
import { aSeller } from "../builders/seller";
import { aPublicWine, aWinePage } from "../builders/wine";
import { request, requestFor } from "./request";
import ShopLayout from "@/app/[address]/(shop)/layout";
import CatalogueNotFound from "@/app/[address]/not-found";
import requestConfig from "@/app/i18n";
import { cookieValueOf, type Line } from "@/features/cart/model/cart";
import { apiSettings } from "@/platform/api/client";
import { urlHeader } from "@/platform/i18n/address";
import { type Language, languageHeader } from "@/platform/i18n/language";
import { requestIdHeader } from "@/platform/observability/request";

vi.mock("next/headers", async () => (await import("./request")).nextHeaders);
vi.mock("next-intl/server", async () => (await import("./request")).nextIntlServer);
// The browser's address, which the language switch reads: the request's, as on a first load.
vi.mock("next/navigation", async (importOriginal) => {
  const { request } = await import("./request");
  const browserUrl = () => new URL(request.headers.get(urlHeader) ?? "/", "http://localhost");
  return {
    ...(await importOriginal<typeof import("next/navigation")>()),
    usePathname: () => browserUrl().pathname,
    useSearchParams: () => browserUrl().searchParams,
  };
});
vi.mock("@sentry/nextjs", { spy: true });

useApi();

let stdout: MockInstance<typeof console.log>;

beforeEach(() => {
  request.headers = new Headers();
  stdout = vi.spyOn(console, "log").mockImplementation(() => undefined);
  vi.mocked(Sentry.captureException).mockClear();
});

afterEach(() => {
  cleanup();
  stdout.mockRestore();
});

function configOfRequest() {
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- a required parameter, unused by i18n.ts
  return requestConfig({ requestLocale: Promise.resolve(undefined) });
}

async function openSellerPage(
  address: string,
  language: Language = "pt",
  url?: string,
  cookie?: string,
) {
  requestFor(address, language, url, cookie);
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

const crastoId = "0190a4c2-0000-7000-8000-000000000001";
const valladoId = "0190a4c2-0000-7000-8000-000000000002";
const bottle: OfferResponse = { units: 1, volumeMl: 750, price: { cents: 1850, currency: "EUR" } };
const crasto = aPublicWine({ id: crastoId, offers: [bottle] });
const vallado = aPublicWine({ id: valladoId, offers: [bottle] });

function aLine(line: Partial<Line> = {}): Line {
  return { wineId: crastoId, volumeMl: 750, units: 1, quantity: 1, ...line };
}

function cartCookie(lines: Line[]) {
  return `lume_cart=${cookieValueOf(lines)}`;
}

/** These wines published, answering `?ids=` as the API does; what each call asked. */
function published(wines: PublicWineResponse[], seller = aSeller()) {
  const asked: { ids: string[]; language: string | null }[] = [];
  api.use(
    answer("/cellar/sellers/quinta-x", seller),
    http.get(`${apiUrl}/cellar/sellers/quinta-x/wines`, ({ request }) => {
      const ids = new URL(request.url).searchParams.getAll("ids").flatMap((ids) => ids.split(","));
      asked.push({ ids, language: request.headers.get("Accept-Language") });
      return HttpResponse.json(aWinePage(wines.filter(({ id }) => ids.includes(id))));
    }),
  );
  return asked;
}

function cartLink(name: string | RegExp) {
  return within(screen.getByRole("banner")).getByRole("link", { name });
}

/** What the badge shows, the link's text after "Carrinho" or "Cart", which only `md` shows. */
function badgeOf(link: HTMLElement) {
  return link.textContent.replace(/^(Carrinho|Cart)/, "").trim();
}

describe("the header's cart", () => {
  it("links to the cart with the count of bottles and cases still offered, gone lines left out", async () => {
    const asked = published([crasto, vallado]);

    await openSellerPage(
      "quinta-x",
      "pt",
      undefined,
      cartCookie([
        aLine({ quantity: 6 }),
        aLine({ wineId: valladoId, quantity: 1 }),
        aLine({ volumeMl: 1500, quantity: 4 }),
      ]),
    );

    const link = cartLink("Carrinho, 7");
    expect(link.getAttribute("href")).toBe("/quinta-x/cart");
    expect(badgeOf(link)).toBe("7");
    expect(asked).toEqual([{ ids: [crastoId, valladoId], language: "pt" }]);
  });

  it("shows no count with nothing in the cart, and calls nothing", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller()));

    await openSellerPage("quinta-x");

    const link = cartLink("Carrinho");
    expect(link.getAttribute("href")).toBe("/quinta-x/cart");
    expect(badgeOf(link)).toBe("");
  });

  it("shows no count when every line is gone", async () => {
    published([]);

    await openSellerPage("quinta-x", "pt", undefined, cartCookie([aLine({ quantity: 6 })]));

    expect(badgeOf(cartLink("Carrinho"))).toBe("");
  });

  it('shows "99+" above 99, its name saying it as shown', async () => {
    published([crasto, vallado]);

    await openSellerPage(
      "quinta-x",
      "pt",
      undefined,
      cartCookie([aLine({ quantity: 99 }), aLine({ wineId: valladoId, quantity: 25 })]),
    );

    expect(badgeOf(cartLink("Carrinho, 99+"))).toBe("99+");
  });

  it("shows 99 at 99", async () => {
    published([crasto]);

    await openSellerPage("quinta-x", "pt", undefined, cartCookie([aLine({ quantity: 99 })]));

    expect(badgeOf(cartLink("Carrinho, 99"))).toBe("99");
  });

  it("carries ?lang= on a page that isn't in the seller's main language, read in it", async () => {
    const asked = published([crasto], aSeller({ languages: ["pt", "en"] }));

    await openSellerPage("quinta-x", "en", undefined, cartCookie([aLine({ quantity: 6 })]));

    const link = cartLink("Cart, 6");
    expect(link.getAttribute("href")).toBe("/quinta-x/cart?lang=en");
    expect(link.textContent).toBe("Cart 6");
    expect(asked).toEqual([{ ids: [crastoId], language: "en" }]);
  });

  it("isn't there for a seller without WhatsApp, which reads no cart", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ whatsapp: null })));

    await openSellerPage("quinta-x", "pt", undefined, cartCookie([aLine({ quantity: 6 })]));

    expect(within(screen.getByRole("banner")).queryByRole("link")).toBeNull();
  });

  for (const [status, code] of [
    [500, "server.error"],
    [429, "server.rate_limited"],
    [400, "validation.failed"],
  ] as const) {
    it(`shows no count when the cart's wines answer ${status}, logged and sent to Sentry`, async () => {
      api.use(
        answer("/cellar/sellers/quinta-x", aSeller()),
        refuse("/cellar/sellers/quinta-x/wines", status, code),
      );

      await openSellerPage("quinta-x", "pt", undefined, cartCookie([aLine({ quantity: 6 })]));

      expect(badgeOf(cartLink("Carrinho"))).toBe("");
      expect(Sentry.captureException).toHaveBeenCalledTimes(1);
      const [line] = stdout.mock.calls.map(([text]) => JSON.parse(String(text)) as object);
      expect(line).toMatchObject({ level: "error", address: "quinta-x" });
    });
  }

  it("leaves the failure to the cart's own page, which throws it, so it's reported once", async () => {
    api.use(
      answer("/cellar/sellers/quinta-x", aSeller()),
      refuse("/cellar/sellers/quinta-x/wines", 500, "server.error"),
    );

    await openSellerPage(
      "quinta-x",
      "pt",
      "/quinta-x/cart?lang=pt",
      cartCookie([aLine({ quantity: 6 })]),
    );

    expect(badgeOf(cartLink("Carrinho"))).toBe("");
    expect(Sentry.captureException).not.toHaveBeenCalled();
    expect(stdout).not.toHaveBeenCalled();
  });

  it("logs the failure with the request's id, its event tagged with it", async () => {
    const setTag = vi.spyOn(Sentry.Scope.prototype, "setTag");
    api.use(
      answer("/cellar/sellers/quinta-x", aSeller()),
      refuse("/cellar/sellers/quinta-x/wines", 500, "server.error"),
    );
    requestFor("quinta-x", "pt", "/quinta-x", cartCookie([aLine()]));
    request.headers.set(requestIdHeader, "req-1");

    const { locale, messages } = await configOfRequest();
    render(
      <NextIntlClientProvider locale={locale} messages={messages}>
        {await ShopLayout({ params: Promise.resolve({ address: "quinta-x" }), children: null })}
      </NextIntlClientProvider>,
    );

    expect(JSON.parse(String(stdout.mock.calls[0]?.[0]))).toMatchObject({ id: "req-1" });
    expect(setTag).toHaveBeenCalledWith("request_id", "req-1");
    setTag.mockRestore();
  });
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
    requestFor("nobody", "en");

    const { locale } = await configOfRequest();

    expect(locale).toBe("en");
  });

  it("is the language asked when the API doesn't answer, for the error page", async () => {
    api.use(refuse("/cellar/sellers/quinta-x", 500, "server.error"));
    requestFor("quinta-x", "en");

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
    requestFor("quinta-x", "en", "/quinta-x/0190a4c2?grape=Baga&lang=en");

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

async function openCatalogueNotFound(address: string, language: Language) {
  requestFor(address, language);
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
