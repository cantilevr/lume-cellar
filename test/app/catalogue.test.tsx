// @vitest-environment jsdom
import { breakpoint } from "@cantilevr/lume-tokens";
import { act, cleanup, screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { answer, api, apiUrl, refuse, useApi } from "../api";
import { aSeller, noFilters } from "../builders/seller";
import { aPublicWine, aWinePage } from "../builders/wine";
import { nearScreen, watchIntersections } from "../intersection";
import { renderPage, request, requestFor } from "./request";
import CataloguePage, { generateMetadata } from "@/app/[address]/(shop)/page";
import type { Language } from "@/platform/i18n/language";

vi.mock("next/headers", async () => (await import("./request")).nextHeaders);
vi.mock("next-intl/server", async () => (await import("./request")).nextIntlServer);

useApi();
watchIntersections();

beforeEach(() => {
  request.headers = new Headers();
});

afterEach(cleanup);

const params = (address: string) => Promise.resolve({ address });

/**
 * Renders the catalogue as a request for it would, in the language i18n.ts picks, with the query
 * given.
 */
async function openCatalogue(
  address: string,
  language: Language = "pt",
  query: Record<string, string | string[]> = {},
) {
  requestFor(address, language);
  await renderPage(() =>
    CataloguePage({ params: params(address), searchParams: Promise.resolve(query) }),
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

  it("asks in the language asked when the seller has it, and writes to the seller in their main one", async () => {
    api.use(
      answer(
        "/cellar/sellers/casa-ferreira",
        aSeller({ languages: ["pt", "en"], whatsapp: "+351 912 345 678" }),
      ),
    );
    const calls = answerWines("casa-ferreira", aWinePage([]));

    await openCatalogue("casa-ferreira", "en");

    expect(calls[0].language).toBe("en");
    const contact = screen.getByRole("link", { name: "Contact on WhatsApp" });
    expect(new URL(contact.getAttribute("href") ?? "").searchParams.get("text")).toBe(
      "Olá Casa Ferreira, vi os vossos vinhos no lume.",
    );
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
  });

  it("opens each wine from its card", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()));
    answerWines(
      "casa-ferreira",
      aWinePage([aPublicWine({ id: "0190a4c2-0000-7000-8000-00000000000a", name: "Redoma" })]),
    );

    await openCatalogue("casa-ferreira");

    expect(screen.getByRole("link", { name: /Redoma/ }).getAttribute("href")).toBe(
      "/casa-ferreira/0190a4c2-0000-7000-8000-00000000000a",
    );
  });

  it("opens each wine in English, with ?lang=en, on an English page of a Portuguese seller", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ languages: ["pt", "en"] })));
    answerWines("quinta-x", aWinePage([aPublicWine({ id: "a", name: "Redoma" })]));

    await openCatalogue("quinta-x", "en");

    expect(screen.getByRole("link", { name: /Redoma/ }).getAttribute("href")).toBe(
      "/quinta-x/a?lang=en",
    );
  });

  it("opens each wine without ?lang= on a page in the seller's main language", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ languages: ["en", "pt"] })));
    answerWines("quinta-x", aWinePage([aPublicWine({ id: "a", name: "Redoma" })]));

    await openCatalogue("quinta-x", "en");

    expect(screen.getByRole("link", { name: /Redoma/ }).getAttribute("href")).toBe("/quinta-x/a");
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
    expect(photo?.getAttribute("sizes")).toBe(`(min-width: ${breakpoint.md}) 256px, 50vw`);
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
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ filters: noFilters })));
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

describe("the filters", () => {
  const filters = {
    producers: ["Niepoort", "Quinta do Crasto"],
    regions: ["Douro", "Dão"],
    grapes: ["Baga", "Touriga Nacional"],
  };

  /** Each select's options, by its label. */
  function optionsOf(label: string) {
    const select = screen.getByRole<HTMLSelectElement>("combobox", { name: label });
    return [...select.options].map((option) => option.text);
  }

  it('are selects of the seller\'s values, "All" first, set to All without a filter', async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ filters })));
    answerWines("casa-ferreira", aWinePage([aPublicWine()]));

    await openCatalogue("casa-ferreira");

    expect(optionsOf("Produtor")).toEqual(["Todos", "Niepoort", "Quinta do Crasto"]);
    expect(optionsOf("Região")).toEqual(["Todos", "Douro", "Dão"]);
    expect(optionsOf("Casta")).toEqual(["Todos", "Baga", "Touriga Nacional"]);
    for (const label of ["Produtor", "Região", "Casta"]) {
      expect(screen.getByRole<HTMLSelectElement>("combobox", { name: label }).value).toBe("");
    }
    expect(screen.queryByRole("link", { name: "Limpar filtros" })).toBeNull();
  });

  it("are a form to the catalogue, each select named as its parameter", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ filters })));
    answerWines("casa-ferreira", aWinePage([aPublicWine()]));

    await openCatalogue("casa-ferreira");

    const form = screen.getByRole<HTMLSelectElement>("combobox", { name: "Produtor" }).form;
    expect(form?.getAttribute("action")).toBe("/casa-ferreira");
    const names = [...(form?.elements ?? [])].map((field) => field.getAttribute("name"));
    expect(names).toEqual(["producer", "region", "grape"]);
  });

  it("keep ?lang= on a page that isn't in the seller's main language", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ languages: ["pt", "en"], filters })));
    answerWines("quinta-x", aWinePage([aPublicWine()]));

    await openCatalogue("quinta-x", "en");

    const form = screen.getByRole<HTMLSelectElement>("combobox", { name: "Producer" }).form;
    const lang = form?.querySelector<HTMLInputElement>('input[type="hidden"][name="lang"]');
    expect(lang?.value).toBe("en");
  });

  it("ask the API for the wines that match the filters in the address, and show them set", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ filters })));
    const calls = answerWines("casa-ferreira", aWinePage([aPublicWine()]));

    await openCatalogue("casa-ferreira", "pt", { producer: "Niepoort", region: "Dão", grape: "" });

    expect(calls[0].query.get("producer")).toBe("Niepoort");
    expect(calls[0].query.get("region")).toBe("Dão");
    expect(calls[0].query.has("grape")).toBe(false);
    expect(calls[0].query.get("limit")).toBe("24");
    expect(screen.getByRole<HTMLSelectElement>("combobox", { name: "Produtor" }).value).toBe(
      "Niepoort",
    );
    expect(screen.getByRole<HTMLSelectElement>("combobox", { name: "Região" }).value).toBe("Dão");
    expect(screen.getByRole<HTMLSelectElement>("combobox", { name: "Casta" }).value).toBe("");
  });

  it("take a parameter's first value when the address repeats it", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ filters })));
    const calls = answerWines("casa-ferreira", aWinePage([aPublicWine()]));

    await openCatalogue("casa-ferreira", "pt", { region: ["Douro", "Dão"] });

    expect(calls[0].query.getAll("region")).toEqual(["Douro"]);
  });

  it("show a value the seller doesn't have, selected", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ filters })));
    answerWines("casa-ferreira", aWinePage([]));

    await openCatalogue("casa-ferreira", "pt", { region: "Alentejo" });

    expect(optionsOf("Região")).toEqual(["Todos", "Alentejo", "Douro", "Dão"]);
    expect(screen.getByRole<HTMLSelectElement>("combobox", { name: "Região" }).value).toBe(
      "Alentejo",
    );
  });

  it('have "Clear filters" while one is set, to the catalogue without them', async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ filters })));
    answerWines("casa-ferreira", aWinePage([aPublicWine()]));

    await openCatalogue("casa-ferreira", "pt", { grape: "Baga" });

    const clear = screen.getByRole("link", { name: "Limpar filtros" });
    expect(clear.getAttribute("href")).toBe("/casa-ferreira");
  });

  it('say "No wines match these filters." when none does, with "Clear filters"', async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ languages: ["pt", "en"], filters })));
    answerWines("quinta-x", aWinePage([]));

    await openCatalogue("quinta-x", "en", { producer: "Niepoort", region: "Dão" });

    expect(screen.getByRole("heading", { name: "No wines match these filters." })).toBeDefined();
    expect(screen.queryByText("No wines here yet")).toBeNull();
    const clears = screen.getAllByRole("link", { name: "Clear filters" });
    expect(clears.map((link) => link.getAttribute("href"))).toEqual([
      "/quinta-x?lang=en",
      "/quinta-x?lang=en",
    ]);
  });

  it("aren't there when the seller has published no wines", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ filters: noFilters })));
    answerWines("casa-ferreira", aWinePage([]));

    await openCatalogue("casa-ferreira");

    expect(screen.getByRole("heading", { name: "Ainda sem vinhos" })).toBeDefined();
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it('say "No wines here yet", without filters, for a seller with none published, whatever the address asks', async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ filters: noFilters })));
    answerWines("casa-ferreira", aWinePage([]));

    await openCatalogue("casa-ferreira", "pt", { producer: "Niepoort" });

    expect(screen.getByRole("heading", { name: "Ainda sem vinhos" })).toBeDefined();
    expect(screen.queryByText("Nenhum vinho corresponde a estes filtros.")).toBeNull();
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it('say "No wines here yet", without filters, when the last wine is unpublished between the calls', async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()));
    answerWines("casa-ferreira", aWinePage([]));

    await openCatalogue("casa-ferreira");

    expect(screen.getByRole("heading", { name: "Ainda sem vinhos" })).toBeDefined();
    expect(screen.queryByRole("combobox")).toBeNull();
  });
});

describe("more wines", () => {
  const twoPages = (address: string) =>
    http.get(`${apiUrl}/cellar/sellers/${address}/wines`, ({ request }) => {
      const query = new URL(request.url).searchParams;
      return query.get("after") === "cursor-1"
        ? HttpResponse.json(aWinePage([aPublicWine({ id: "wine-2", name: "Vinha Maria Teresa" })]))
        : HttpResponse.json(
            aWinePage([aPublicWine({ id: "wine-1", name: "Crasto Superior" })], "cursor-1"),
          );
    });

  it("load as the buyer nears the grid's end, through moreWines, in the same grid", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ languages: ["pt", "en"] })));
    api.use(twoPages("casa-ferreira"));
    await openCatalogue("casa-ferreira", "en");

    await act(async () => nearScreen());

    const cards = within(await screen.findByRole("list")).getAllByRole("link");
    expect(cards.map((card) => card.getAttribute("href"))).toEqual([
      "/casa-ferreira/wine-1?lang=en",
      "/casa-ferreira/wine-2?lang=en",
    ]);
  });

  it("on ?after=, are the 24 after the cursor, with the filters", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()));
    const calls = answerWines("casa-ferreira", aWinePage([aPublicWine()]));

    await openCatalogue("casa-ferreira", "pt", { after: "cursor-1", region: "Douro" });

    expect(calls[0]?.query.get("after")).toBe("cursor-1");
    expect(calls[0]?.query.get("region")).toBe("Douro");
    expect(calls[0]?.query.get("limit")).toBe("24");
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("redirect a cursor the API refuses to the first page, 307, keeping the rest of the query", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ languages: ["pt", "en"] })));
    api.use(
      refuse("/cellar/sellers/casa-ferreira/wines", 422, "request.invalid", [
        { field: "after", code: "paging.cursor.invalid" },
      ]),
    );
    requestFor("casa-ferreira", "en");

    await expect(
      CataloguePage({
        params: params("casa-ferreira"),
        searchParams: Promise.resolve({ region: "Douro", after: "damaged", lang: "en" }),
      }),
    ).rejects.toMatchObject({
      digest: "NEXT_REDIRECT;replace;/casa-ferreira?region=Douro&lang=en;307;",
    });
  });

  it("redirect a cursor past the last wine to the first page, as when wines were unpublished since", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()));
    answerWines("casa-ferreira", aWinePage([]));
    requestFor("casa-ferreira");

    await expect(
      CataloguePage({
        params: params("casa-ferreira"),
        searchParams: Promise.resolve({ grape: "Baga", after: "cursor-9" }),
      }),
    ).rejects.toMatchObject({ digest: "NEXT_REDIRECT;replace;/casa-ferreira?grape=Baga;307;" });
  });

  it("throw a refusal on another field, for the error page", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()));
    api.use(
      refuse("/cellar/sellers/casa-ferreira/wines", 422, "request.invalid", [
        { field: "limit", code: "paging.limit.invalid" },
      ]),
    );
    requestFor("casa-ferreira");

    await expect(
      CataloguePage({ params: params("casa-ferreira"), searchParams: Promise.resolve({}) }),
    ).rejects.toMatchObject({ status: 422 });
  });

  it("on ?after=, say noindex, follow; the first page doesn't", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()));
    requestFor("casa-ferreira");

    const later = await generateMetadata({
      params: params("casa-ferreira"),
      searchParams: Promise.resolve({ after: "cursor-1" }),
    });
    const first = await generateMetadata({
      params: params("casa-ferreira"),
      searchParams: Promise.resolve({}),
    });

    expect(later.robots).toEqual({ index: false, follow: true });
    expect(first.robots).toBeUndefined();
  });
});

describe("the title", () => {
  for (const { languages, title } of [
    { languages: ["pt"] as const, title: "Casa Ferreira · Vinhos" },
    { languages: ["en"] as const, title: "Casa Ferreira · Wines" },
  ]) {
    it(`is "${title}"`, async () => {
      api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ languages: [...languages] })));
      requestFor("casa-ferreira");

      const metadata = await generateMetadata({
        params: params("casa-ferreira"),
        searchParams: Promise.resolve({}),
      });

      expect(metadata.title).toBe(title);
    });
  }
});

describe("the canonical address", () => {
  it("is the ?lang= address of the page's language, naming both and the plain one as x-default", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ languages: ["pt", "en"] })));
    requestFor("casa-ferreira", "en");

    const metadata = await generateMetadata({
      params: params("casa-ferreira"),
      searchParams: Promise.resolve({}),
    });

    expect(metadata.alternates).toEqual({
      canonical: "/casa-ferreira?lang=en",
      languages: {
        pt: "/casa-ferreira?lang=pt",
        en: "/casa-ferreira?lang=en",
        "x-default": "/casa-ferreira",
      },
    });
  });

  it("is the plain address, with no alternates, for a seller with one language", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ languages: ["en"] })));
    requestFor("casa-ferreira", "en");

    const metadata = await generateMetadata({
      params: params("casa-ferreira"),
      searchParams: Promise.resolve({}),
    });

    expect(metadata.alternates).toEqual({ canonical: "/casa-ferreira" });
  });

  it("has neither the filters nor the cursor", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ languages: ["pt", "en"] })));
    requestFor("casa-ferreira", "pt", "/casa-ferreira?grape=Baga&after=cursor-1&lang=pt");

    const metadata = await generateMetadata({
      params: params("casa-ferreira"),
      searchParams: Promise.resolve({ grape: "Baga", after: "cursor-1", lang: "pt" }),
    });

    expect(metadata.alternates).toMatchObject({ canonical: "/casa-ferreira?lang=pt" });
  });
});

describe("the link preview's tags", () => {
  const logoUrl = "https://files.lumeserve.com/accounts/1/logo.png";

  it("are the seller's name, \"Wines from {seller}\" in the page's language, and the canonical address", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ languages: ["pt", "en"], logoUrl })));
    requestFor("casa-ferreira", "en");

    const metadata = await generateMetadata({
      params: params("casa-ferreira"),
      searchParams: Promise.resolve({ grape: "Baga" }),
    });

    expect(metadata.openGraph).toEqual({
      type: "website",
      url: "/casa-ferreira?lang=en",
      title: "Casa Ferreira",
      description: "Wines from Casa Ferreira",
    });
  });

  it('say "Vinhos de {seller}" in Portuguese', async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ logoUrl })));
    requestFor("casa-ferreira", "pt");

    const metadata = await generateMetadata({
      params: params("casa-ferreira"),
      searchParams: Promise.resolve({}),
    });

    expect(metadata.openGraph).toMatchObject({ description: "Vinhos de Casa Ferreira" });
  });

  it("name no image for a seller with no logo", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ logoUrl: null })));
    requestFor("casa-ferreira");

    const metadata = await generateMetadata({
      params: params("casa-ferreira"),
      searchParams: Promise.resolve({}),
    });

    expect(metadata.openGraph).toMatchObject({ images: [] });
  });
});
