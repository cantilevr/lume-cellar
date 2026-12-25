// @vitest-environment jsdom
import type { OfferResponse, PublicWineResponse } from "@cantilevr/lume-api-client";
import { breakpoint } from "@cantilevr/lume-tokens";
import { answer, api, API_URL, refuse, useApi } from "@test/api";
import { aSeller } from "@test/builders/seller";
import { aPublicWine, aWinePage } from "@test/builders/wine";
import { act, cleanup, fireEvent, screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderPage, request, requestFor } from "./request";
import WineNotFound from "@/app/[address]/(shop)/[wineId]/not-found";
import WineRoute, { generateMetadata } from "@/app/[address]/(shop)/[wineId]/page";
import { cookieValueOf, type Line } from "@/features/cart/model/cart";
import type { Language } from "@/platform/i18n/language";

vi.mock("next/headers", async () => (await import("./request")).nextHeaders);
vi.mock("next-intl/server", async () => (await import("./request")).nextIntlServer);

useApi();

beforeEach(() => {
  request.headers = new Headers();
});

afterEach(cleanup);

const WINE_ID = "0190a4c2-0000-7000-8000-000000000001";
const WINE_PATH = `/cellar/sellers/casa-ferreira/wines/${WINE_ID}`;
const params = (address: string, id = WINE_ID) => Promise.resolve({ address, wineId: id });

async function openWine(address = "casa-ferreira", language: Language = "pt", cookie?: string) {
  requestFor(address, language, `/${address}`, cookie);
  await renderPage(() => WineRoute({ params: params(address), searchParams: Promise.resolve({}) }));
}

const crasto = aPublicWine({
  id: WINE_ID,
  producer: "Quinta do Crasto",
  name: "Crasto Superior",
  vintage: 2020,
  region: "Douro",
  grapes: ["Touriga Nacional", "Touriga Franca"],
  alcohol: 135,
  notes: "Fruta vermelha madura.",
  photoUrl: "https://files.lumeserve.com/accounts/1/wines/a/photo.jpg",
  sheetUrl: "https://files.lumeserve.com/accounts/1/wines/a/sheet.pdf",
  offers: [
    { units: 1, volumeMl: 750, price: { cents: 1850, currency: "EUR" } },
    { units: 1, volumeMl: 1500, price: { cents: 4200, currency: "EUR" } },
    { units: 6, volumeMl: 750, price: { cents: 10500, currency: "EUR" } },
  ],
});

function facts() {
  const list = document.querySelector("dl");
  return [...(list?.querySelectorAll("dt") ?? [])].map(
    (term) => `${term.textContent}: ${term.nextElementSibling?.textContent}`,
  );
}

function formatItems() {
  const list = screen.getByRole("heading", { name: /Formatos|Formats/ }).nextElementSibling;
  return within(list as HTMLElement).getAllByRole("listitem");
}

function formats() {
  return formatItems().map(
    // `Intl`'s no-break spaces as spaces.
    (item) => item.firstElementChild?.textContent.replaceAll("\u00a0", " ") ?? "",
  );
}

describe("a wine", () => {
  it("shows its producer and title, its facts, notes and formats, in Portuguese", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()), answer(WINE_PATH, crasto));

    await openWine();

    expect(screen.getByText("Quinta do Crasto")).toBeDefined();
    expect(screen.getByRole("heading", { level: 1, name: "Crasto Superior 2020" })).toBeDefined();
    expect(facts()).toEqual([
      "Região: Douro",
      "Castas: Touriga Nacional, Touriga Franca",
      "Colheita: 2020",
      "Álcool: 13,5%",
    ]);
    expect(screen.getByRole("heading", { name: "Notas de prova" })).toBeDefined();
    expect(screen.getByText("Fruta vermelha madura.")).toBeDefined();
    expect(formats()).toEqual(["750 ml18,50 €", "1,5 l42,00 €", "Caixa de 6 x 750 ml105,00 €"]);
    expect(screen.getByText("Preços com IVA incluído.")).toBeDefined();
  });

  it("formats its facts and formats in English for an English page", async () => {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller({ languages: ["pt", "en"] })),
      answer(WINE_PATH, { ...crasto, alcohol: 140 }),
    );

    await openWine("casa-ferreira", "en");

    expect(facts()).toEqual([
      "Region: Douro",
      "Grapes: Touriga Nacional, Touriga Franca",
      "Vintage: 2020",
      "Alcohol: 14%",
    ]);
    expect(formats()).toEqual(["750 ml€18.50", "1.5 l€42.00", "Case of 6 x 750 ml€105.00"]);
    expect(screen.getByText("Prices include VAT.")).toBeDefined();
  });

  it("asks the API for the wine in the page's language, its address encoded", async () => {
    const asked: { path: string; language: string | null }[] = [];
    api.use(
      answer("/cellar/sellers/..%2Fx", aSeller({ languages: ["en"] })),
      http.get(`${API_URL}/cellar/sellers/:address/wines/:wineId`, ({ request }) => {
        asked.push({
          path: new URL(request.url).pathname,
          language: request.headers.get("accept-language"),
        });
        return HttpResponse.json(crasto);
      }),
    );

    requestFor("../x");
    await renderPage(() =>
      WineRoute({ params: params("../x"), searchParams: Promise.resolve({}) }),
    );

    expect(asked).toEqual([{ path: `/cellar/sellers/..%2Fx/wines/${WINE_ID}`, language: "en" }]);
  });

  it("links back to the catalogue, and opens the technical sheet in a new tab", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()), answer(WINE_PATH, crasto));

    await openWine();

    expect(screen.getByRole("link", { name: "Todos os vinhos" }).getAttribute("href")).toBe(
      "/casa-ferreira",
    );
    const sheet = screen.getByRole("link", { name: "Ficha técnica (PDF)" });
    expect(sheet.getAttribute("href")).toBe(crasto.sheetUrl);
    expect(sheet.getAttribute("target")).toBe("_blank");
  });

  it("links back to the catalogue with ?lang= when the page isn't in the seller's main language", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ languages: ["pt", "en"] })));
    api.use(answer(WINE_PATH, crasto));

    await openWine("casa-ferreira", "en");

    expect(screen.getByRole("link", { name: "All wines" }).getAttribute("href")).toBe(
      "/casa-ferreira?lang=en",
    );
  });

  it("shows its photo resized for the page, loaded first", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()), answer(WINE_PATH, crasto));

    await openWine();

    const photo = document.querySelector("img");
    expect(photo?.getAttribute("alt")).toBe("");
    expect(photo?.getAttribute("sizes")).toBe(`(min-width: ${breakpoint.md}) 440px, 100vw`);
    expect(photo?.getAttribute("loading")).toBe("eager");
    const src = new URL(photo?.getAttribute("src") ?? "", "http://cellar.test");
    expect(src.pathname).toBe("/_next/image");
    expect(src.searchParams.get("url")).toBe(crasto.photoUrl);
  });

  it("shows a bottle without a photo", async () => {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller()),
      answer(WINE_PATH, { ...crasto, photoUrl: null }),
    );

    await openWine();

    expect(document.querySelector("img")).toBeNull();
    expect(document.querySelector("svg.lucide-bottle-wine")).not.toBeNull();
  });

  it("leaves out what it hasn't: region, grapes, vintage, notes, the sheet", async () => {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller()),
      answer(WINE_PATH, {
        ...crasto,
        name: "Bruto",
        vintage: null,
        region: null,
        grapes: [],
        notes: null,
        sheetUrl: null,
      }),
    );

    await openWine();

    expect(screen.getByRole("heading", { level: 1, name: "Bruto" })).toBeDefined();
    expect(facts()).toEqual(["Álcool: 13,5%"]);
    expect(screen.queryByRole("heading", { name: "Notas de prova" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Ficha técnica (PDF)" })).toBeNull();
    expect(screen.queryByText(/NV/)).toBeNull();
  });

  it("is a 404 when the wine isn't published, or the seller is gone by its call", async () => {
    for (const code of ["cellar.wine.not_found", "cellar.seller.not_found"]) {
      api.use(answer("/cellar/sellers/casa-ferreira", aSeller()), refuse(WINE_PATH, 404, code));

      await expect(
        WineRoute({ params: params("casa-ferreira"), searchParams: Promise.resolve({}) }),
      ).rejects.toMatchObject({ digest: "NEXT_HTTP_ERROR_FALLBACK;404" });
    }
  });

  it("is a 404 when the wine is unpublished before its read in the seller's language", async () => {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller({ languages: ["pt", "en"] })),
      http.get(`${API_URL}${WINE_PATH}`, ({ request }) =>
        request.headers.get("Accept-Language") === "en"
          ? HttpResponse.json(crasto)
          : HttpResponse.json(
              { type: "about:blank", status: 404, code: "cellar.wine.not_found", errors: [] },
              { status: 404, headers: { "Content-Type": "application/problem+json" } },
            ),
      ),
    );
    requestFor("casa-ferreira", "en");

    await expect(
      WineRoute({ params: params("casa-ferreira"), searchParams: Promise.resolve({}) }),
    ).rejects.toMatchObject({ digest: "NEXT_HTTP_ERROR_FALLBACK;404" });
  });

  it("throws the API's failure, for the error page", async () => {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller()),
      refuse(WINE_PATH, 500, "server.error"),
    );

    await expect(
      WineRoute({ params: params("casa-ferreira"), searchParams: Promise.resolve({}) }),
    ).rejects.toMatchObject({ status: 500 });
  });
});

describe("a wine not found", () => {
  it("is a 404 without asking for the wine when its id isn't a UUID", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()));
    requestFor("casa-ferreira");

    await expect(
      WineRoute({ params: params("casa-ferreira", "a-wine"), searchParams: Promise.resolve({}) }),
    ).rejects.toMatchObject({ digest: "NEXT_HTTP_ERROR_FALLBACK;404" });
    expect(
      await generateMetadata({
        params: params("casa-ferreira", "a-wine"),
        searchParams: Promise.resolve({}),
      }),
    ).toEqual({});
  });

  for (const { languages, heading, link } of [
    {
      languages: ["pt" as const],
      heading: "Este vinho já não está no catálogo.",
      link: "Ver o catálogo",
    },
    {
      languages: ["en" as const],
      heading: "This wine is no longer in the catalogue.",
      link: "See the catalogue",
    },
  ]) {
    it(`says "${heading}" in the seller's language, with a link to the catalogue`, async () => {
      api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ languages })));

      await openNotFound();

      expect(screen.getByRole("heading", { level: 1, name: heading })).toBeDefined();
      expect(screen.getByRole("link", { name: link }).getAttribute("href")).toBe("/casa-ferreira");
      expect(document.title).toBe(heading);
      expect(document.querySelector('meta[name="robots"]')).toBeNull();
    });
  }
});

describe("a wine not found, on a page in the seller's other language", () => {
  it("links to the catalogue with ?lang=", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller({ languages: ["pt", "en"] })));

    await openNotFound("en");

    expect(screen.getByRole("link", { name: "See the catalogue" }).getAttribute("href")).toBe(
      "/casa-ferreira?lang=en",
    );
  });
});

async function openNotFound(language: Language = "pt") {
  requestFor("casa-ferreira", language);
  await renderPage(() => WineNotFound());
}

describe("Ask on WhatsApp", () => {
  it("opens a message to the seller about the wine", async () => {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller({ whatsapp: "+351 912 345 678" })),
      answer(WINE_PATH, crasto),
    );

    await openWine();

    const ask = screen.getByRole("link", { name: "Perguntar por WhatsApp" });
    expect(ask.getAttribute("href")).toBe(
      `https://wa.me/351912345678?text=${encodeURIComponent(
        "Olá Casa Ferreira, gostaria de perguntar sobre o Quinta do Crasto Crasto Superior 2020.",
      )}`,
    );
    expect(ask.getAttribute("target")).toBe("_blank");
  });

  for (const [languages, page, other, message] of [
    [
      ["pt", "en"],
      "en",
      "pt",
      "Olá Casa Ferreira, gostaria de perguntar sobre o Quinta do Crasto Crasto Superior Tinto.",
    ],
    [
      ["en", "pt"],
      "pt",
      "en",
      "Hello Casa Ferreira, I'd like to ask about Quinta do Crasto Crasto Superior Red.",
    ],
  ] as const) {
    it(`names the wine in the seller's language, ${other}, on a page in ${page}, read in it once more`, async () => {
      const asked: (string | null)[] = [];
      api.use(
        answer("/cellar/sellers/casa-ferreira", aSeller({ languages: [...languages] })),
        http.get(`${API_URL}${WINE_PATH}`, ({ request }) => {
          const language = request.headers.get("Accept-Language");
          asked.push(language);
          const name = language === "en" ? "Crasto Superior Red" : "Crasto Superior Tinto";
          return HttpResponse.json({ ...crasto, name, vintage: null });
        }),
      );

      await openWine("casa-ferreira", page);

      const ask = screen.getByRole("link", { name: /^(Perguntar por|Ask on) WhatsApp$/ });
      expect(ask.textContent).toBe(page === "en" ? "Ask on WhatsApp" : "Perguntar por WhatsApp");
      expect(new URL(ask.getAttribute("href") ?? "").searchParams.get("text")).toBe(message);
      expect(asked.toSorted()).toEqual(["en", "pt"]);
    });
  }

  it("shares the page's read of the wine when the page is in the seller's language", async () => {
    const asked: (string | null)[] = [];
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller({ languages: ["pt", "en"] })),
      http.get(`${API_URL}${WINE_PATH}`, ({ request }) => {
        asked.push(request.headers.get("Accept-Language"));
        return HttpResponse.json(crasto);
      }),
    );

    await openWine();

    expect(screen.getByRole("link", { name: "Perguntar por WhatsApp" })).toBeDefined();
    expect(asked).toEqual(["pt"]);
  });

  it("isn't there for a seller without WhatsApp", async () => {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller({ whatsapp: null })),
      answer(WINE_PATH, crasto),
    );

    await openWine();

    expect(screen.getByRole("heading", { level: 1 })).toBeDefined();
    expect(screen.queryByRole("link", { name: /WhatsApp/ })).toBeNull();
  });

  it("doesn't read the wine again for a seller without WhatsApp", async () => {
    const asked: (string | null)[] = [];
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller({ whatsapp: null, languages: ["pt", "en"] })),
      http.get(`${API_URL}${WINE_PATH}`, ({ request }) => {
        asked.push(request.headers.get("Accept-Language"));
        return HttpResponse.json(crasto);
      }),
    );

    await openWine("casa-ferreira", "en");

    expect(asked).toEqual(["en"]);
  });
});

describe("Add", () => {
  it("is on each format, with a quantity from 1, for a seller with WhatsApp", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()), answer(WINE_PATH, crasto));

    await openWine();

    for (const item of formatItems()) {
      expect(within(item).getByRole("spinbutton", { name: "Quantidade" })).toMatchObject({
        value: "1",
        min: "1",
        max: "99",
      });
      expect(within(item).getByRole("button", { name: "Adicionar ao carrinho" })).toBeDefined();
    }
  });

  it("isn't there, nor the quantity, for a seller without WhatsApp", async () => {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller({ whatsapp: null })),
      answer(WINE_PATH, crasto),
    );

    await openWine();

    expect(formats()).toHaveLength(3);
    expect(screen.queryByRole("spinbutton")).toBeNull();
    expect(screen.queryByRole("button", { name: "Adicionar ao carrinho" })).toBeNull();
  });

  for (const [language, add, failed] of [
    ["pt", "Adicionar ao carrinho", "Não foi possível atualizar o carrinho. Tente novamente."],
    ["en", "Add to cart", "Couldn't update the cart. Try again."],
  ] as const) {
    it(`says "${failed}" on its format when the API can't be read`, async () => {
      api.use(
        answer("/cellar/sellers/casa-ferreira", aSeller({ languages: ["pt", "en"] })),
        answer(WINE_PATH, crasto),
      );
      await openWine("casa-ferreira", language);

      api.use(refuse("/cellar/sellers/casa-ferreira", 503, "unavailable"));
      const [bottle] = formatItems();

      await act(async () => {
        fireEvent.click(within(bottle as HTMLElement).getByRole("button", { name: add }));
      });

      expect(within(bottle as HTMLElement).getByRole("status")).toHaveProperty(
        "textContent",
        failed,
      );
    });
  }
});

describe("a full cart", () => {
  const otherId = (n: number) => `0190a4c2-0000-7000-8000-${String(100 + n).padStart(12, "0")}`;
  const bottle: OfferResponse = { units: 1, volumeMl: 750, price: { cents: 900, currency: "EUR" } };
  // 19 other wines, each a line, and the wine's own 750 ml: 20 lines.
  const others = Array.from({ length: 19 }, (_, n) =>
    aPublicWine({ id: otherId(n), offers: [bottle] }),
  );
  const lines: Line[] = [
    ...others.map(({ id }) => ({ wineId: id, volumeMl: 750, units: 1, quantity: 1 })),
    { wineId: WINE_ID, volumeMl: 750, units: 1, quantity: 2 },
  ];
  const cart = `lume_cart=${cookieValueOf(lines)}`;

  function published(wines: PublicWineResponse[]) {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller({ languages: ["pt", "en"] })),
      answer(WINE_PATH, crasto),
      http.get(`${API_URL}/cellar/sellers/casa-ferreira/wines`, ({ request }) => {
        const ids = new URL(request.url).searchParams
          .getAll("ids")
          .flatMap((ids) => ids.split(","));
        return HttpResponse.json(aWinePage(wines.filter(({ id }) => ids.includes(id))));
      }),
    );
  }

  function addOf(item: HTMLElement, name: string) {
    return within(item).getByRole<HTMLButtonElement>("button", { name });
  }

  for (const [language, add, full] of [
    ["pt", "Adicionar ao carrinho", "O carrinho está cheio: até 20 vinhos diferentes."],
    ["en", "Add to cart", "Your cart is full: up to 20 different wines."],
  ] as const) {
    it(`disables Add on the formats not in the cart, saying "${full}"; one in the cart still adds`, async () => {
      published([...others, crasto]);

      await openWine("casa-ferreira", language, cart);

      const [inCart, magnum, caseOf6] = formatItems() as HTMLElement[];
      expect(addOf(inCart, add).disabled).toBe(false);
      expect(addOf(magnum, add).disabled).toBe(true);
      expect(addOf(caseOf6, add).disabled).toBe(true);
      expect(screen.getAllByText(full)).toHaveLength(1);
    });
  }

  it("enables Add again once a line in the cart is no longer offered, without the note", async () => {
    published([...others.slice(1), crasto]);

    await openWine("casa-ferreira", "pt", cart);

    for (const item of formatItems()) {
      expect(addOf(item, "Adicionar ao carrinho").disabled).toBe(false);
    }
    expect(screen.queryByText(/O carrinho está cheio/)).toBeNull();
  });

  it("leaves Add as usual, without the note, when the cart's wines can't be read", async () => {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller()),
      answer(WINE_PATH, crasto),
      refuse("/cellar/sellers/casa-ferreira/wines", 500, "server.error"),
    );

    await openWine("casa-ferreira", "pt", cart);

    for (const item of formatItems()) {
      expect(addOf(item, "Adicionar ao carrinho").disabled).toBe(false);
    }
    expect(screen.queryByText(/O carrinho está cheio/)).toBeNull();
  });
});

describe("the structured data", () => {
  function structuredData() {
    const script = document.querySelector('script[type="application/ld+json"]');
    return {
      data: JSON.parse(script?.textContent ?? "null") as unknown,
      text: script?.textContent,
    };
  }

  it("is a Product with an Offer per format, its price in euros, without availability", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()), answer(WINE_PATH, crasto));

    await openWine();

    const name = "Quinta do Crasto Crasto Superior 2020";
    const offer = (price: string, units: number, volumeMl: number) => ({
      "@type": "Offer",
      price,
      priceCurrency: "EUR",
      eligibleQuantity: { "@type": "QuantitativeValue", value: units, unitCode: "H87" },
      itemOffered: {
        "@type": "Product",
        name,
        size: { "@type": "QuantitativeValue", value: volumeMl, unitCode: "MLT" },
      },
    });
    expect(structuredData().data).toEqual({
      "@context": "https://schema.org",
      "@type": "Product",
      name,
      brand: { "@type": "Brand", name: "Quinta do Crasto" },
      image: crasto.photoUrl,
      offers: [offer("18.50", 1, 750), offer("42.00", 1, 1500), offer("105.00", 6, 750)],
    });
  });

  it("has no image without a photo, not even the seller's logo", async () => {
    api.use(
      answer(
        "/cellar/sellers/casa-ferreira",
        aSeller({ logoUrl: "https://files.lumeserve.com/logo.png" }),
      ),
      answer(WINE_PATH, { ...crasto, photoUrl: null }),
    );

    await openWine();

    expect(structuredData().data).not.toHaveProperty("image");
  });

  it("escapes <, so a name can't close its script", async () => {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller()),
      answer(WINE_PATH, { ...crasto, name: "</script><b>Bruto</b>" }),
    );

    await openWine();

    const { data, text } = structuredData();
    expect(text).not.toContain("<");
    expect(data).toMatchObject({ name: "Quinta do Crasto </script><b>Bruto</b> 2020" });
  });
});

describe("the title", () => {
  it("isn't asked for the wine when no seller has the address", async () => {
    api.use(refuse("/cellar/sellers/quinta-x", 404, "cellar.seller.not_found"));
    requestFor("quinta-x");

    const metadata = await generateMetadata({
      params: params("quinta-x", "a-wine"),
      searchParams: Promise.resolve({}),
    });

    expect(metadata).toEqual({});
  });

  for (const { wine, title } of [
    { wine: crasto, title: "Quinta do Crasto Crasto Superior 2020 · Casa Ferreira" },
    {
      wine: { ...crasto, vintage: null },
      title: "Quinta do Crasto Crasto Superior · Casa Ferreira",
    },
  ]) {
    it(`is "${title}"`, async () => {
      api.use(answer("/cellar/sellers/casa-ferreira", aSeller()), answer(WINE_PATH, wine));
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
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller({ languages: ["pt", "en"] })),
      answer(WINE_PATH, crasto),
    );
    requestFor("casa-ferreira", "pt");

    const metadata = await generateMetadata({
      params: params("casa-ferreira"),
      searchParams: Promise.resolve({}),
    });

    const path = `/casa-ferreira/${WINE_ID}`;
    expect(metadata.alternates).toEqual({
      canonical: `${path}?lang=pt`,
      languages: { pt: `${path}?lang=pt`, en: `${path}?lang=en`, "x-default": path },
    });
  });

  it("is the plain address, with no alternates, for a seller with one language", async () => {
    api.use(answer("/cellar/sellers/casa-ferreira", aSeller()), answer(WINE_PATH, crasto));
    requestFor("casa-ferreira", "en");

    const metadata = await generateMetadata({
      params: params("casa-ferreira"),
      searchParams: Promise.resolve({}),
    });

    expect(metadata.alternates).toEqual({ canonical: `/casa-ferreira/${WINE_ID}` });
  });

  it("has the wine's id as the API answers it, for one typed in uppercase", async () => {
    const upper = WINE_ID.toUpperCase();
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller()),
      answer(`/cellar/sellers/casa-ferreira/wines/${upper}`, crasto),
    );
    requestFor("casa-ferreira");

    const metadata = await generateMetadata({
      params: params("casa-ferreira", upper),
      searchParams: Promise.resolve({}),
    });

    expect(metadata.alternates).toEqual({ canonical: `/casa-ferreira/${WINE_ID}` });
  });
});

describe("the link preview's tags", () => {
  const logoUrl = "https://files.lumeserve.com/accounts/1/logo.png";

  async function openGraphOf(
    seller: Parameters<typeof aSeller>[0],
    wine: Parameters<typeof aPublicWine>[0],
    language: Language = "pt",
  ) {
    api.use(
      answer("/cellar/sellers/casa-ferreira", aSeller(seller)),
      answer(WINE_PATH, aPublicWine({ ...crasto, ...wine })),
    );
    requestFor("casa-ferreira", language);

    const metadata = await generateMetadata({
      params: params("casa-ferreira"),
      searchParams: Promise.resolve({}),
    });
    return metadata.openGraph;
  }

  it("are the wine's full name, its region and cheapest format, and the canonical address", async () => {
    expect(await openGraphOf({ languages: ["pt", "en"] }, {}, "en")).toEqual({
      type: "website",
      url: `/casa-ferreira/${WINE_ID}?lang=en`,
      title: "Quinta do Crasto Crasto Superior 2020",
      description: "Douro · From €18.50, 750 ml",
    });
  });

  it("are in Portuguese on a Portuguese page", async () => {
    expect(await openGraphOf({}, {})).toMatchObject({
      description: "Douro · Desde 18,50 €, 750 ml",
    });
  });

  it("leave out the region when the wine has none", async () => {
    expect(await openGraphOf({ languages: ["en"] }, { region: null }, "en")).toMatchObject({
      description: "From €18.50, 750 ml",
    });
  });

  it("name a case by its bottles", async () => {
    const offers: OfferResponse[] = [
      { units: 6, volumeMl: 750, price: { cents: 9000, currency: "EUR" } },
      { units: 1, volumeMl: 1500, price: { cents: 9000, currency: "EUR" } },
    ];

    expect(await openGraphOf({ languages: ["en"] }, { offers }, "en")).toMatchObject({
      description: "Douro · From €90.00, Case of 6 x 750 ml",
    });
  });

  it("name the segment's image for a wine with a photo, or with the seller's logo", async () => {
    expect(await openGraphOf({ logoUrl: null }, {})).not.toHaveProperty("images");
    expect(await openGraphOf({ logoUrl }, { photoUrl: null })).not.toHaveProperty("images");
  });

  it("name no image for a wine with neither a photo nor the seller's logo", async () => {
    expect(await openGraphOf({ logoUrl: null }, { photoUrl: null })).toMatchObject({ images: [] });
  });
});
