// @vitest-environment jsdom
import type { OfferResponse, PublicWineResponse } from "@cantilevr/lume-api-client";
import { answer, api, API_URL, refuse, useApi } from "@test/api";
import { aSeller } from "@test/builders/seller";
import { aPublicWine, aWinePage } from "@test/builders/wine";
import { cleanup, screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderPage, request, requestFor } from "./request";
import CartRoute, { generateMetadata } from "@/app/[address]/(shop)/cart/page";
import { cookieValueOf, type Line } from "@/features/cart/model/cart";
import type { Language } from "@/platform/i18n/language";

vi.mock("next/headers", async () => (await import("./request")).nextHeaders);
vi.mock("next-intl/server", async () => (await import("./request")).nextIntlServer);

useApi();

beforeEach(() => {
  request.headers = new Headers();
});

afterEach(cleanup);

const CRASTO_ID = "0190a4c2-0000-7000-8000-000000000001";
const VALLADO_ID = "0190a4c2-0000-7000-8000-000000000002";
const bottle: OfferResponse = { units: 1, volumeMl: 750, price: { cents: 1850, currency: "EUR" } };
const magnum: OfferResponse = { units: 1, volumeMl: 1500, price: { cents: 4200, currency: "EUR" } };
const caseOfSix: OfferResponse = {
  units: 6,
  volumeMl: 750,
  price: { cents: 10500, currency: "EUR" },
};

const crasto = aPublicWine({
  id: CRASTO_ID,
  producer: "Quinta do Crasto",
  name: "Crasto Superior",
  vintage: 2020,
  photoUrl: "https://files.lumeserve.com/accounts/1/wines/a/photo.jpg",
  offers: [bottle, magnum, caseOfSix],
});

const vallado = aPublicWine({
  id: VALLADO_ID,
  producer: "Quinta do Vallado",
  name: "Tinto",
  vintage: null,
  offers: [bottle],
});

function aLine(line: Partial<Line> = {}): Line {
  return { wineId: CRASTO_ID, volumeMl: 750, units: 1, quantity: 1, ...line };
}

const params = Promise.resolve({ address: "quinta-x" });

async function openCart(lines: Line[], language: Language = "pt", url = "/quinta-x/cart") {
  const query = new URL(url, "http://localhost").searchParams;
  requestFor(
    "quinta-x",
    language,
    url,
    lines.length > 0 ? `lume_cart=${cookieValueOf(lines)}` : undefined,
  );
  await renderPage(() =>
    CartRoute({ params, searchParams: Promise.resolve(Object.fromEntries(query)) }),
  );
}

function published(wines: PublicWineResponse[], seller = aSeller()) {
  const asked: { ids: string[]; language: string | null }[] = [];
  api.use(
    answer("/cellar/sellers/quinta-x", seller),
    http.get(`${API_URL}/cellar/sellers/quinta-x/wines`, ({ request }) => {
      const ids = new URL(request.url).searchParams.getAll("ids").flatMap((ids) => ids.split(","));
      asked.push({ ids, language: request.headers.get("Accept-Language") });
      // In the list's order, not the ids', as the API answers.
      return HttpResponse.json(aWinePage(wines.filter(({ id }) => ids.includes(id))));
    }),
  );
  return asked;
}

function lines() {
  // `Intl`'s no-break spaces as spaces.
  return within(screen.getByRole("list"))
    .getAllByRole("listitem")
    .map((item) => item.textContent.replaceAll(" ", " "));
}

function text(name: RegExp) {
  return screen.getByText(name).textContent.replaceAll(" ", " ");
}

describe("the cart's lines", () => {
  it("are in the order added, not the API's, each with its format, quantity, prices and total", async () => {
    const asked = published([crasto, vallado]);

    await openCart([
      aLine({ wineId: VALLADO_ID, quantity: 2 }),
      aLine({ quantity: 6 }),
      aLine({ units: 6, quantity: 1 }),
    ]);

    expect(screen.getByRole("heading", { level: 1, name: "O seu carrinho" })).toBeDefined();
    expect(lines()).toEqual([
      "Quinta do Vallado Tinto750 ml · 2 × 18,50 €37,00 €Remover",
      "Quinta do Crasto Crasto Superior 2020750 ml · 6 × 18,50 €111,00 €Remover",
      "Quinta do Crasto Crasto Superior 2020Caixa de 6 x 750 ml · 1 × 105,00 €105,00 €Remover",
    ]);
    expect(text(/^Total/)).toBe("Total 253,00 €");
    expect(
      screen.getByText("IVA incluído. O vendedor confirma os preços e a disponibilidade."),
    ).toBeDefined();
    expect(asked).toEqual([{ ids: [VALLADO_ID, CRASTO_ID], language: "pt" }]);
  });

  it("are at today's prices, the format as it is now", async () => {
    published([
      aPublicWine({ ...crasto, offers: [{ ...magnum, price: { cents: 4500, currency: "EUR" } }] }),
    ]);

    await openCart([aLine({ volumeMl: 1500, quantity: 2 })]);

    expect(lines()).toEqual([
      "Quinta do Crasto Crasto Superior 20201,5 l · 2 × 45,00 €90,00 €Remover",
    ]);
    expect(text(/^Total/)).toBe("Total 90,00 €");
  });

  it("leave out a wine no longer published and a format no longer offered", async () => {
    published([crasto]);

    await openCart([
      aLine({ wineId: VALLADO_ID }),
      aLine({ volumeMl: 375 }),
      aLine({ quantity: 3 }),
    ]);

    expect(lines()).toEqual([
      "Quinta do Crasto Crasto Superior 2020750 ml · 3 × 18,50 €55,50 €Remover",
    ]);
    expect(text(/^Total/)).toBe("Total 55,50 €");
  });

  for (const [language, quantity, decrease, increase] of [
    ["pt", "Quantidade", "Menos um", "Mais um"],
    ["en", "Quantity", "One less", "One more"],
  ] as const) {
    it(`each have a stepper of its quantity, its minus disabled at 1, in ${language}`, async () => {
      published([crasto, vallado], aSeller({ languages: ["pt", "en"] }));

      await openCart([aLine({ quantity: 6 }), aLine({ wineId: VALLADO_ID })], language);

      const [crastoLine, valladoLine] = within(screen.getByRole("list")).getAllByRole("listitem");
      const stepper = (line: HTMLElement) => ({
        quantity: within(line).getByRole<HTMLInputElement>("spinbutton", { name: quantity }).value,
        minus: within(line).getByRole<HTMLButtonElement>("button", { name: decrease }).disabled,
        plus: within(line).getByRole<HTMLButtonElement>("button", { name: increase }).disabled,
      });
      expect(stepper(crastoLine)).toEqual({ quantity: "6", minus: false, plus: false });
      expect(stepper(valladoLine)).toEqual({ quantity: "1", minus: true, plus: false });
    });
  }

  for (const [language, remove, empty] of [
    ["pt", "Remover", "Esvaziar o carrinho"],
    ["en", "Remove", "Empty the cart"],
  ] as const) {
    it(`each have Remove, and the cart "${empty}", in ${language}`, async () => {
      published([crasto, vallado], aSeller({ languages: ["pt", "en"] }));

      await openCart([aLine(), aLine({ wineId: VALLADO_ID })], language);

      for (const line of within(screen.getByRole("list")).getAllByRole("listitem")) {
        expect(within(line).getByRole("button", { name: remove })).toBeDefined();
      }
      expect(screen.getAllByRole("button", { name: empty })).toHaveLength(1);
    });
  }

  it("link their photo and name to the wine", async () => {
    published([crasto]);

    await openCart([aLine()]);

    const [photo, name] = within(screen.getByRole("listitem")).getAllByRole("link", {
      hidden: true,
    });
    expect(photo.getAttribute("href")).toBe(`/quinta-x/${CRASTO_ID}`);
    expect(photo.getAttribute("aria-hidden")).toBe("true");
    expect(photo.querySelector("img")?.getAttribute("alt")).toBe("");
    expect(name.getAttribute("href")).toBe(`/quinta-x/${CRASTO_ID}`);
    expect(name.textContent).toBe("Quinta do Crasto Crasto Superior 2020");
  });

  it("show a bottle for a wine without a photo", async () => {
    published([vallado]);

    await openCart([aLine({ wineId: VALLADO_ID })]);

    const [photo] = within(screen.getByRole("listitem")).getAllByRole("link", { hidden: true });
    expect(photo.querySelector("img")).toBeNull();
    expect(photo.querySelector("svg")).not.toBeNull();
  });

  it("are in English, the links carrying ?lang=en, for an English page", async () => {
    const asked = published([crasto], aSeller({ languages: ["pt", "en"] }));

    await openCart([aLine({ quantity: 6 })], "en", "/quinta-x/cart?lang=en");

    // And once more in the seller's, for the message.
    expect(asked).toEqual([
      { ids: [CRASTO_ID], language: "en" },
      { ids: [CRASTO_ID], language: "pt" },
    ]);
    expect(screen.getByRole("heading", { level: 1, name: "Your cart" })).toBeDefined();
    expect(lines()).toEqual([
      "Quinta do Crasto Crasto Superior 2020750 ml · 6 × €18.50€111.00Remove",
    ]);
    expect(text(/^Total/)).toBe("Total €111.00");
    expect(
      screen.getByText("VAT included. The seller confirms prices and availability."),
    ).toBeDefined();
    expect(screen.getByRole("link", { name: /Crasto Superior/ }).getAttribute("href")).toBe(
      `/quinta-x/${CRASTO_ID}?lang=en`,
    );
  });

  it("are in the seller's one language, whatever was asked", async () => {
    published([crasto]);

    await openCart([aLine()], "en");

    expect(screen.getByRole("heading", { level: 1, name: "O seu carrinho" })).toBeDefined();
  });
});

function sent() {
  const link = screen.getByRole("link", { name: /^(Enviar por|Send on) WhatsApp$/ });
  return {
    target: link.getAttribute("target"),
    to: link.getAttribute("href")?.split("?")[0],
    message: new URL(link.getAttribute("href") ?? "").searchParams
      .get("text")
      ?.replaceAll(" ", " "),
  };
}

describe("Send on WhatsApp", () => {
  it("opens WhatsApp to the seller, in a new tab, with a line per offered wine and no prices", async () => {
    const asked = published([crasto, vallado]);

    await openCart([
      aLine({ quantity: 6 }),
      aLine({ wineId: VALLADO_ID, quantity: 2 }),
      aLine({ volumeMl: 375 }),
      aLine({ units: 6 }),
    ]);

    expect(sent()).toEqual({
      target: "_blank",
      to: "https://wa.me/351912345678",
      message: [
        "Olá Casa Ferreira, gostaria de encomendar:",
        "- 6 x Quinta do Crasto Crasto Superior 2020, 750 ml",
        "- 2 x Quinta do Vallado Tinto, 750 ml",
        "- 1 x Quinta do Crasto Crasto Superior 2020, Caixa de 6 x 750 ml",
      ].join("\n"),
    });
    // The page's language is the seller's, so the message shares the page's call.
    expect(asked).toEqual([{ ids: [CRASTO_ID, VALLADO_ID], language: "pt" }]);
  });

  for (const [languages, page, other, intro, size] of [
    [["pt", "en"], "en", "pt", "Olá Casa Ferreira, gostaria de encomendar:", "1,5 l"],
    [["en", "pt"], "pt", "en", "Hello Casa Ferreira, I'd like to order:", "1.5 l"],
  ] as const) {
    it(`is wholly in the seller's language, ${other}, on a page in ${page}, the wines read in it once more`, async () => {
      const asked: (string | null)[] = [];
      api.use(
        answer("/cellar/sellers/quinta-x", aSeller({ languages: [...languages] })),
        http.get(`${API_URL}/cellar/sellers/quinta-x/wines`, ({ request }) => {
          const language = request.headers.get("Accept-Language");
          asked.push(language);
          const name = language === "en" ? "Crasto Superior Red" : "Crasto Superior Tinto";
          return HttpResponse.json(aWinePage([{ ...crasto, name }]));
        }),
      );

      await openCart([aLine({ volumeMl: 1500 })], page, `/quinta-x/cart?lang=${page}`);

      expect(sent().message).toBe(
        [
          intro,
          `- 1 x Quinta do Crasto ${other === "en" ? "Crasto Superior Red" : "Crasto Superior Tinto"} 2020, ${size}`,
        ].join("\n"),
      );
      expect(
        screen.getByRole("link", { name: /^(Enviar por|Send on) WhatsApp$/ }).textContent,
      ).toBe(page === "en" ? "Send on WhatsApp" : "Enviar por WhatsApp");
      expect(asked.toSorted()).toEqual(["en", "pt"]);
    });
  }

  for (const [state, cart] of [
    ["an empty cart", []],
    ["a cart whose every line is gone", [aLine()]],
  ] as const) {
    it(`isn't there for ${state}`, async () => {
      published([]);

      await openCart([...cart]);

      expect(screen.queryByRole("link", { name: "Enviar por WhatsApp" })).toBeNull();
    });
  }
});

describe("wines no longer offered", () => {
  const dropped = "Alguns vinhos já não estão disponíveis e foram retirados do carrinho.";

  for (const [gone, line] of [
    ["a wine no longer published", aLine({ wineId: VALLADO_ID })],
    ["a format no longer offered", aLine({ volumeMl: 375 })],
  ] as const) {
    it(`are said above the lines, for ${gone}`, async () => {
      published([crasto]);

      await openCart([line, aLine({ quantity: 3 })]);

      const notice = screen.getByRole("alert");
      expect(notice.textContent).toBe(dropped);
      expect(
        notice.compareDocumentPosition(screen.getByRole("list")) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      expect(lines()).toHaveLength(1);
    });
  }

  it("are said in English", async () => {
    published([crasto], aSeller({ languages: ["pt", "en"] }));

    await openCart([aLine({ wineId: VALLADO_ID }), aLine()], "en");

    expect(screen.getByRole("alert").textContent).toBe(
      "Some wines are no longer available and were removed from your cart.",
    );
  });

  it("aren't said once the cookie holds only what's offered", async () => {
    published([crasto]);

    await openCart([aLine({ quantity: 3 })]);

    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByText(dropped)).toBeNull();
  });

  it("are said above the empty state when every line is gone, with no total and no Send", async () => {
    published([]);

    await openCart([aLine(), aLine({ wineId: VALLADO_ID })]);

    const notice = screen.getByRole("alert");
    expect(notice.textContent).toBe(dropped);
    expect(
      notice.compareDocumentPosition(
        screen.getByRole("heading", { name: "O carrinho está vazio" }),
      ) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.queryByText(/^Total/)).toBeNull();
    expect(screen.queryByRole("link", { name: "Enviar por WhatsApp" })).toBeNull();
  });

  it("aren't said for an empty cart", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller()));

    await openCart([]);

    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("an empty cart", () => {
  it("says so, with See the wines, no total, and calls nothing but the seller", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller()));

    await openCart([]);

    expect(screen.getByRole("heading", { name: "O carrinho está vazio" })).toBeDefined();
    expect(screen.getByText("Adicione vinhos do catálogo.")).toBeDefined();
    expect(screen.getByRole("link", { name: "Ver os vinhos" }).getAttribute("href")).toBe(
      "/quinta-x",
    );
    expect(screen.queryByText(/^Total/)).toBeNull();
    expect(screen.queryByRole("button", { name: "Esvaziar o carrinho" })).toBeNull();
  });

  it("is what a cart shows once every line is gone", async () => {
    published([]);

    await openCart([aLine(), aLine({ wineId: VALLADO_ID })]);

    expect(screen.getByRole("heading", { name: "O carrinho está vazio" })).toBeDefined();
    expect(screen.queryByRole("listitem")).toBeNull();
    expect(screen.queryByText(/^Total/)).toBeNull();
    expect(screen.queryByRole("button", { name: "Esvaziar o carrinho" })).toBeNull();
  });

  it("takes See the wines to the catalogue with ?lang=", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ languages: ["pt", "en"] })));

    await openCart([], "en", "/quinta-x/cart?lang=en");

    expect(screen.getByRole("link", { name: "See the wines" }).getAttribute("href")).toBe(
      "/quinta-x?lang=en",
    );
  });
});

describe("a seller without WhatsApp", () => {
  it("has no cart: it redirects, 307, to the catalogue", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ whatsapp: null })));

    await expect(openCart([aLine()])).rejects.toMatchObject({
      digest: "NEXT_REDIRECT;replace;/quinta-x;307;",
    });
  });

  it("redirects dropping a ?lang= the seller hasn't, as the layout would", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ whatsapp: null, languages: ["pt"] })));

    await expect(openCart([], "en", "/quinta-x/cart?lang=en")).rejects.toMatchObject({
      digest: "NEXT_REDIRECT;replace;/quinta-x;307;",
    });
  });

  it("redirects keeping ?lang=", async () => {
    api.use(
      answer("/cellar/sellers/quinta-x", aSeller({ whatsapp: null, languages: ["pt", "en"] })),
    );

    await expect(openCart([], "en", "/quinta-x/cart?lang=en")).rejects.toMatchObject({
      digest: "NEXT_REDIRECT;replace;/quinta-x?lang=en;307;",
    });
  });
});

describe("when the API fails", () => {
  it("the cart's wines failing is the error page", async () => {
    api.use(
      answer("/cellar/sellers/quinta-x", aSeller()),
      refuse("/cellar/sellers/quinta-x/wines", 500, "server.error"),
    );

    await expect(openCart([aLine()])).rejects.toMatchObject({ status: 500 });
  });

  it("a seller gone between the calls is the catalogue's not-found", async () => {
    api.use(
      answer("/cellar/sellers/quinta-x", aSeller()),
      refuse("/cellar/sellers/quinta-x/wines", 404, "cellar.seller.not_found"),
    );

    await expect(openCart([aLine()])).rejects.toMatchObject({
      digest: "NEXT_HTTP_ERROR_FALLBACK;404",
    });
  });
});

describe("the cart's metadata", () => {
  for (const [language, title] of [
    ["pt", "Carrinho · Casa Ferreira"],
    ["en", "Cart · Casa Ferreira"],
  ] as const) {
    it(`is titled "${title}", and noindex`, async () => {
      api.use(answer("/cellar/sellers/quinta-x", aSeller({ languages: ["pt", "en"] })));
      requestFor("quinta-x", language);

      const metadata = await generateMetadata({ params, searchParams: Promise.resolve({}) });

      expect(metadata).toEqual({ title, robots: { index: false } });
    });
  }
});
