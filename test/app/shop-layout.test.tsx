// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answer, api, refuse, useApi } from "../api";
import { aSeller } from "../builders/seller";
import ShopLayout from "@/app/[address]/(shop)/layout";
import requestConfig from "@/app/i18n";
import { addressHeader } from "@/platform/i18n/address";

const request = vi.hoisted(() => ({ headers: new Headers() }));
vi.mock("next/headers", () => ({ headers: async () => request.headers }));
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

/** Renders a seller's page as a request for it would: its language from i18n.ts, then the layout. */
async function openSellerPage(address: string, acceptLanguage = "pt-PT") {
  request.headers = new Headers({ [addressHeader]: address, "accept-language": acceptLanguage });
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

  it("is in English, and links lume's English pages, for a seller whose main language is English", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ languages: ["en", "pt"] })));

    await openSellerPage("quinta-x");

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
  it("is the seller's main language, whatever the buyer's browser asks", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ languages: ["en", "pt"] })));

    expect(await openSellerPage("quinta-x", "pt-PT")).toBe("en");
  });

  it("is the language asked when the address is no seller's", async () => {
    api.use(refuse("/cellar/sellers/nobody", 404, "cellar.seller.not_found"));
    request.headers = new Headers({ [addressHeader]: "nobody", "accept-language": "en-GB" });

    const { locale } = await configOfRequest();

    expect(locale).toBe("en");
  });

  it("is the language asked on a page that isn't a seller's", async () => {
    request.headers = new Headers({ "accept-language": "en-GB" });

    const { locale } = await configOfRequest();

    expect(locale).toBe("en");
  });
});
