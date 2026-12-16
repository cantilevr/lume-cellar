// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answer, api, apiUrl, refuse, useApi } from "../api";
import { aSeller } from "../builders/seller";
import { aPublicWine, aWinePage } from "../builders/wine";
import CataloguePage, { generateMetadata } from "@/app/[address]/(shop)/page";
import requestConfig from "@/app/i18n";
import { addressHeader } from "@/platform/i18n/address";

const request = vi.hoisted(() => ({ headers: new Headers() }));
vi.mock("next/headers", () => ({ headers: async () => request.headers }));
// next-intl's server entry refuses outside a Server Component: its calls are answered from i18n.ts's
// config for the request, as on the server.
vi.mock("next-intl/server", async () => {
  const { createTranslator } = await import("next-intl");
  const config = async () => {
    const { default: i18n } = await import("@/app/i18n");
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- a required parameter, unused by i18n.ts
    return i18n({ requestLocale: Promise.resolve(undefined) });
  };
  return {
    getRequestConfig: <Config,>(c: Config) => c,
    getLocale: async () => (await config()).locale,
    getTranslations: async (namespace: string) => {
      const { locale, messages } = await config();
      if (!messages) throw new Error("i18n.ts gave no messages");
      return createTranslator({ locale, messages, namespace });
    },
  };
});

useApi();

beforeEach(() => {
  request.headers = new Headers();
});

afterEach(cleanup);

const params = (address: string) => Promise.resolve({ address });

/** Renders the catalogue as a request for it would, in the language i18n.ts picks. */
async function openCatalogue(address: string, acceptLanguage = "pt-PT") {
  request.headers = new Headers({ [addressHeader]: address, "accept-language": acceptLanguage });
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- a required parameter, unused by i18n.ts
  const { locale, messages } = await requestConfig({ requestLocale: Promise.resolve(undefined) });
  const page = await CataloguePage({ params: params(address), searchParams: Promise.resolve({}) });
  render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      {page}
    </NextIntlClientProvider>,
  );
}

/** Answers the seller's wines, and keeps each call's query and Accept-Language. */
function answerWines(address: string, body: ReturnType<typeof aWinePage>) {
  const calls: { query: URLSearchParams; language: string | null }[] = [];
  api.use(
    http.get(`${apiUrl}/cellar/sellers/${address}/wines`, ({ request }) => {
      calls.push({
        query: new URL(request.url).searchParams,
        language: request.headers.get("accept-language"),
      });
      return HttpResponse.json(body);
    }),
  );
  return calls;
}

describe("the seller's intro", () => {
  it("shows the seller's name as the page's title, and Contact on WhatsApp", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ whatsapp: "+351 912 345 678" })));
    answerWines("casa-ferreira", aWinePage([]));

    await openCatalogue("casa-ferreira");

    expect(screen.getByRole("heading", { level: 1, name: "Casa Ferreira" })).toBeDefined();
    const contact = screen.getByRole("link", { name: "Contactar por WhatsApp" });
    expect(contact.getAttribute("href")).toBe(
      `https://wa.me/351912345678?text=${encodeURIComponent("Olá Casa Ferreira, vi os vossos vinhos no lume.")}`,
    );
    expect(contact.getAttribute("target")).toBe("_blank");
  });

  it("writes the message in English for a seller whose main language is English", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ name: "Quinta X", languages: ["en"] })));
    answerWines("quinta-x", aWinePage([]));

    await openCatalogue("quinta-x");

    const contact = screen.getByRole("link", { name: "Contact on WhatsApp" });
    expect(new URL(contact.getAttribute("href") ?? "").searchParams.get("text")).toBe(
      "Hello Quinta X, I saw your wines on lume.",
    );
  });

  it("has no Contact on WhatsApp for a seller without WhatsApp", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ whatsapp: null })));
    answerWines("casa-ferreira", aWinePage([aPublicWine()]));

    await openCatalogue("casa-ferreira");

    expect(screen.getByRole("heading", { level: 1, name: "Casa Ferreira" })).toBeDefined();
    expect(screen.queryByRole("link", { name: /WhatsApp/ })).toBeNull();
  });
});

describe("the wines", () => {
  it("asks for the first 24 published wines, in the page's language", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ name: "Quinta X", languages: ["en"] })));
    const calls = answerWines("quinta-x", aWinePage([]));

    await openCatalogue("quinta-x");

    expect(calls).toHaveLength(1);
    expect(calls[0].query.get("limit")).toBe("24");
    expect(calls[0].language).toBe("en");
  });

  it("shows each as a card, in the API's order: producer, name and vintage, region", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()));
    answerWines(
      "casa-ferreira",
      aWinePage([
        aPublicWine({
          id: "a",
          producer: "Quinta do Crasto",
          name: "Crasto Superior",
          vintage: 2020,
          region: "Douro",
        }),
        aPublicWine({ id: "b", producer: "Niepoort", name: "Redoma", vintage: null, region: null }),
      ]),
    );

    await openCatalogue("casa-ferreira");

    const cards = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(cards.map((card) => card.textContent)).toEqual([
      "Quinta do CrastoCrasto Superior 2020Douro",
      "NiepoortRedoma",
    ]);
    expect(screen.queryByRole("link", { name: /Crasto/ })).toBeNull();
  });

  it("shows a photo resized for the card, and a bottle without one", async () => {
    const photoUrl = "https://files.lumeserve.com/accounts/1/wines/a/photo.jpg";
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()));
    answerWines(
      "casa-ferreira",
      aWinePage([aPublicWine({ id: "a", photoUrl }), aPublicWine({ id: "b", photoUrl: null })]),
    );

    await openCatalogue("casa-ferreira");

    const [withPhoto, withoutPhoto] = within(screen.getByRole("list")).getAllByRole("listitem");
    const photo = withPhoto.querySelector("img");
    expect(photo?.getAttribute("alt")).toBe("");
    expect(photo?.getAttribute("sizes")).toBe("(min-width: 768px) 256px, 50vw");
    const src = new URL(photo?.getAttribute("src") ?? "", "http://cellar.test");
    expect(src.pathname).toBe("/_next/image");
    expect(src.searchParams.get("url")).toBe(photoUrl);
    expect(withoutPhoto.querySelector("img")).toBeNull();
    expect(withoutPhoto.querySelector("svg.lucide-bottle-wine")).not.toBeNull();
  });

  it("loads the first 8 photos at once, and the rest as the buyer scrolls near them", async () => {
    const wines = Array.from({ length: 10 }, (_, i) =>
      aPublicWine({
        id: `w${i}`,
        photoUrl: `https://files.lumeserve.com/accounts/1/wines/w${i}/photo.jpg`,
      }),
    );
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()));
    answerWines("casa-ferreira", aWinePage(wines));

    await openCatalogue("casa-ferreira");

    const loading = [...document.querySelectorAll("img")].map((img) => img.getAttribute("loading"));
    expect(loading).toEqual([...Array<string>(8).fill("eager"), "lazy", "lazy"]);
  });

  it('says "No wines here yet" when the seller has published none', async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()));
    answerWines("casa-ferreira", aWinePage([]));

    await openCatalogue("casa-ferreira");

    expect(screen.getByRole("heading", { name: "Ainda sem vinhos" })).toBeDefined();
    expect(screen.getByText("Casa Ferreira ainda não publicou vinhos.")).toBeDefined();
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("is the catalogue's not-found page when the seller is gone by the wines' call", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()));
    api.use(refuse("/cellar/sellers/casa-ferreira/wines", 404, "cellar.seller.not_found"));

    await expect(
      CataloguePage({ params: params("casa-ferreira"), searchParams: Promise.resolve({}) }),
    ).rejects.toMatchObject({ digest: "NEXT_HTTP_ERROR_FALLBACK;404" });
  });

  it("throws the API's failure, for the error page", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()));
    api.use(refuse("/cellar/sellers/casa-ferreira/wines", 500, "server.error"));

    await expect(
      CataloguePage({ params: params("casa-ferreira"), searchParams: Promise.resolve({}) }),
    ).rejects.toMatchObject({ status: 500 });
  });
});

describe("the title", () => {
  for (const { languages, title } of [
    { languages: ["pt"] as const, title: "Casa Ferreira · Vinhos" },
    { languages: ["en"] as const, title: "Casa Ferreira · Wines" },
  ]) {
    it(`is "${title}"`, async () => {
      api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ languages: [...languages] })));
      request.headers = new Headers({ [addressHeader]: "casa-ferreira" });

      const metadata = await generateMetadata({
        params: params("casa-ferreira"),
        searchParams: Promise.resolve({}),
      });

      expect(metadata.title).toBe(title);
    });
  }
});
