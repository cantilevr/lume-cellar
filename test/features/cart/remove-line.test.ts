import type { OfferResponse, PublicWineResponse } from "@cantilevr/lume-api-client";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { answer, api, API_URL, refuse, useApi } from "../../api";
import { aSeller } from "../../builders/seller";
import { aPublicWine, aWinePage } from "../../builders/wine";
import { removeLine } from "@/features/cart";
import { cookieValueOf, type Line, linesOf } from "@/features/cart/model/cart";

type Set = { name: string; value: string; options: Record<string, unknown> };

const jar = { value: undefined as string | undefined, set: [] as Set[] };

const refresh = vi.hoisted(() => vi.fn());

vi.mock("next/cache", () => ({ refresh }));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "lume_cart" && jar.value !== undefined ? { name, value: jar.value } : undefined,
    set: (name: string, value: string, options: Record<string, unknown>) => {
      jar.set.push({ name, value, options });
    },
  }),
}));

useApi();

beforeEach(() => {
  jar.value = undefined;
  jar.set = [];
  refresh.mockClear();
});

const CRASTO = "0190a4c2-0000-7000-8000-000000000001";
const VALLADO = "0190a4c2-0000-7000-8000-000000000002";

const bottle: OfferResponse = { units: 1, volumeMl: 750, price: { cents: 1850, currency: "EUR" } };
const magnum: OfferResponse = { units: 1, volumeMl: 1500, price: { cents: 4200, currency: "EUR" } };

const crastoWine = aPublicWine({ id: CRASTO, offers: [bottle, magnum] });
const valladoWine = aPublicWine({ id: VALLADO, offers: [bottle] });

const crastoBottle = { wineId: CRASTO, volumeMl: 750, units: 1 };

function aLine(line: Partial<Line> = {}): Line {
  return { wineId: CRASTO, volumeMl: 750, units: 1, quantity: 1, ...line };
}

function inCart(...lines: Line[]) {
  jar.value = cookieValueOf(lines);
}

function published(...wines: PublicWineResponse[]) {
  const asked: URLSearchParams[] = [];
  api.use(
    answer("/cellar/sellers/quinta-x", aSeller()),
    http.get(`${API_URL}/cellar/sellers/quinta-x/wines`, ({ request }) => {
      const query = new URL(request.url).searchParams;
      asked.push(query);
      const ids = query.getAll("ids").flatMap((ids) => ids.split(","));
      return HttpResponse.json(aWinePage(wines.filter(({ id }) => ids.includes(id))));
    }),
  );

  return asked;
}

function unchanged() {
  expect(jar.set).toEqual([]);
  expect(refresh).toHaveBeenCalledOnce();
}

function written() {
  expect(jar.set).toHaveLength(1);
  // Setting the cookie renders the page again.
  expect(refresh).not.toHaveBeenCalled();
  return linesOf(jar.set[0]?.value);
}

describe("removing a line", () => {
  it("takes the line away, the others keeping their places", async () => {
    published(crastoWine, valladoWine);
    inCart(aLine({ wineId: VALLADO }), aLine({ quantity: 6 }), aLine({ volumeMl: 1500 }));

    await removeLine("quinta-x", crastoBottle);

    expect(written()).toEqual([aLine({ wineId: VALLADO }), aLine({ volumeMl: 1500 })]);
  });

  it("takes the last line away, leaving an empty cart", async () => {
    published(crastoWine);
    inCart(aLine());

    await removeLine("quinta-x", crastoBottle);

    expect(written()).toEqual([]);
  });

  it("writes the cart for that seller's pages only, for 30 days, out of the browser's scripts", async () => {
    published(crastoWine, valladoWine);
    inCart(aLine(), aLine({ wineId: VALLADO }));

    await removeLine("quinta-x", crastoBottle);

    expect(jar.set[0]).toMatchObject({
      name: "lume_cart",
      options: {
        path: "/quinta-x",
        maxAge: 30 * 24 * 60 * 60,
        httpOnly: true,
        secure: true,
        sameSite: "lax",
      },
    });
  });

  it("reads the cart's wines in one call, each once, a page of 50", async () => {
    const asked = published(crastoWine, valladoWine);
    inCart(aLine(), aLine({ volumeMl: 1500 }), aLine({ wineId: VALLADO }));

    await removeLine("quinta-x", crastoBottle);

    expect(asked).toHaveLength(1);
    expect(asked[0]?.get("limit")).toBe("50");
    expect(asked[0]?.getAll("ids").flatMap((ids) => ids.split(","))).toEqual([CRASTO, VALLADO]);
  });

  it("writes the cart without the lines no longer offered", async () => {
    published(crastoWine);
    inCart(
      aLine({ wineId: VALLADO }),
      aLine({ volumeMl: 375 }),
      aLine(),
      aLine({ volumeMl: 1500 }),
    );

    await removeLine("quinta-x", crastoBottle);

    expect(written()).toEqual([aLine({ volumeMl: 1500 })]);
  });

  it("takes away a line no longer offered too", async () => {
    published(valladoWine);
    inCart(aLine(), aLine({ wineId: VALLADO }));

    await removeLine("quinta-x", crastoBottle);

    expect(written()).toEqual([aLine({ wineId: VALLADO })]);
  });

  it("names the wine by its id in lowercase, as the cookie holds it", async () => {
    published(crastoWine);
    inCart(aLine(), aLine({ volumeMl: 1500 }));

    await removeLine("quinta-x", { ...crastoBottle, wineId: CRASTO.toUpperCase() });

    expect(written()).toEqual([aLine({ volumeMl: 1500 })]);
  });
});

describe("a remove that changes nothing, rendering the page again as it is", () => {
  it("is a line no longer in the cart, as another tab removed it, calling no wines", async () => {
    const asked = published(crastoWine, valladoWine);
    inCart(aLine({ wineId: VALLADO }));

    await removeLine("quinta-x", crastoBottle);

    unchanged();
    expect(asked).toEqual([]);
  });

  it("is an empty cart", async () => {
    published(crastoWine);

    await removeLine("quinta-x", crastoBottle);

    unchanged();
  });

  it("is a seller without WhatsApp", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ whatsapp: null })));
    inCart(aLine());

    await removeLine("quinta-x", crastoBottle);

    unchanged();
  });

  it("is a seller the API no longer answers, as when its Cellar is off", async () => {
    api.use(refuse("/cellar/sellers/quinta-x", 404, "cellar.seller.not_found"));
    inCart(aLine());

    await removeLine("quinta-x", crastoBottle);

    unchanged();
  });

  // The arguments come from the browser, whatever their types say: each is refused calling nothing.
  for (const [why, address, format] of [
    ["a wine id that isn't a UUID", "quinta-x", { ...crastoBottle, wineId: "crasto" }],
    ["no size", "quinta-x", { ...crastoBottle, volumeMl: 0 }],
    ["units that aren't whole", "quinta-x", { ...crastoBottle, units: 1.5 }],
    ["no format", "quinta-x", null],
    ["an address that isn't one", "../x", crastoBottle],
    ["an address not in its normal form", "Quinta-X", crastoBottle],
  ] as const) {
    it(`is ${why}`, async () => {
      inCart(aLine());

      await removeLine(address, format as unknown as Parameters<typeof removeLine>[1]);

      unchanged();
    });
  }
});

describe("a remove when the API can't be read", () => {
  it("throws, changing nothing, when the seller can't be read", async () => {
    api.use(refuse("/cellar/sellers/quinta-x", 503, "unavailable"));
    inCart(aLine());

    await expect(removeLine("quinta-x", crastoBottle)).rejects.toThrow();
    expect(jar.set).toEqual([]);
  });

  it("throws, changing nothing, when the cart's wines can't be read", async () => {
    api.use(
      answer("/cellar/sellers/quinta-x", aSeller()),
      refuse("/cellar/sellers/quinta-x/wines", 500, "internal"),
    );
    inCart(aLine());

    await expect(removeLine("quinta-x", crastoBottle)).rejects.toThrow();
    expect(jar.set).toEqual([]);
  });
});
