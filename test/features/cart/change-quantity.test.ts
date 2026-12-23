import type { OfferResponse, PublicWineResponse } from "@cantilevr/lume-api-client";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { answer, api, API_URL, refuse, useApi } from "../../api";
import { aSeller } from "../../builders/seller";
import { aPublicWine, aWinePage } from "../../builders/wine";
import { changeQuantity } from "@/features/cart";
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

describe("changing a line's quantity", () => {
  it("sets the line to that quantity, not adding to it, and the line keeps its place", async () => {
    published(crastoWine, valladoWine);
    inCart(aLine({ quantity: 6 }), aLine({ wineId: VALLADO }));

    await changeQuantity("quinta-x", crastoBottle, 2);

    expect(written()).toEqual([aLine({ quantity: 2 }), aLine({ wineId: VALLADO })]);
  });

  for (const quantity of [1, 99]) {
    it(`takes it to ${quantity}`, async () => {
      published(crastoWine);
      inCart(aLine({ quantity: 50 }));

      await changeQuantity("quinta-x", crastoBottle, quantity);

      expect(written()).toEqual([aLine({ quantity })]);
    });
  }

  it("writes the cart for that seller's pages only, for 30 days, out of the browser's scripts", async () => {
    published(crastoWine);
    inCart(aLine());

    await changeQuantity("quinta-x", crastoBottle, 3);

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

    await changeQuantity("quinta-x", crastoBottle, 2);

    expect(asked).toHaveLength(1);
    expect(asked[0]?.get("limit")).toBe("50");
    expect(asked[0]?.getAll("ids").flatMap((ids) => ids.split(","))).toEqual([CRASTO, VALLADO]);
  });

  it("writes the cart without the lines no longer offered", async () => {
    published(crastoWine);
    inCart(aLine({ wineId: VALLADO }), aLine({ volumeMl: 375 }), aLine());

    await changeQuantity("quinta-x", crastoBottle, 4);

    expect(written()).toEqual([aLine({ quantity: 4 })]);
  });

  it("names the wine by its id in lowercase, as the cookie holds it", async () => {
    published(crastoWine);
    inCart(aLine());

    await changeQuantity("quinta-x", { ...crastoBottle, wineId: CRASTO.toUpperCase() }, 5);

    expect(written()).toEqual([aLine({ quantity: 5 })]);
  });
});

describe("a change that changes nothing, rendering the page again as it is", () => {
  it("is a line no longer in the cart, as another tab removed it: it isn't added again, calling nothing", async () => {
    const asked = published(crastoWine, valladoWine);
    inCart(aLine({ wineId: VALLADO }));

    await changeQuantity("quinta-x", crastoBottle, 2);

    unchanged();
    expect(asked).toEqual([]);
  });

  it("is an empty cart", async () => {
    published(crastoWine);

    await changeQuantity("quinta-x", crastoBottle, 2);

    unchanged();
  });

  it("is a line no longer offered", async () => {
    published(valladoWine);
    inCart(aLine(), aLine({ wineId: VALLADO }));

    await changeQuantity("quinta-x", crastoBottle, 2);

    unchanged();
  });

  it("is a seller without WhatsApp", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ whatsapp: null })));
    inCart(aLine());

    await changeQuantity("quinta-x", crastoBottle, 2);

    unchanged();
  });

  it("is a seller the API no longer answers, as when its Cellar is off", async () => {
    api.use(refuse("/cellar/sellers/quinta-x", 404, "cellar.seller.not_found"));
    inCart(aLine());

    await changeQuantity("quinta-x", crastoBottle, 2);

    unchanged();
  });

  // The arguments come from the browser, whatever their types say: each is refused calling nothing.
  for (const [why, address, format, quantity] of [
    ["a quantity of 0", "quinta-x", crastoBottle, 0],
    ["a quantity of 100", "quinta-x", crastoBottle, 100],
    ["a quantity that isn't whole", "quinta-x", crastoBottle, 1.5],
    ["a quantity that isn't a number", "quinta-x", crastoBottle, NaN],
    ["a wine id that isn't a UUID", "quinta-x", { ...crastoBottle, wineId: "crasto" }, 1],
    ["no size", "quinta-x", { ...crastoBottle, volumeMl: 0 }, 1],
    ["no format", "quinta-x", null, 1],
    ["an address that isn't one", "../x", crastoBottle, 1],
    ["an address not in its normal form", "Quinta-X", crastoBottle, 1],
  ] as const) {
    it(`is ${why}`, async () => {
      inCart(aLine({ quantity: 6 }));

      await changeQuantity(
        address,
        format as unknown as Parameters<typeof changeQuantity>[1],
        quantity,
      );

      unchanged();
    });
  }
});

describe("a change when the API can't be read", () => {
  it("throws, changing nothing, when the seller can't be read", async () => {
    api.use(refuse("/cellar/sellers/quinta-x", 503, "unavailable"));
    inCart(aLine());

    await expect(changeQuantity("quinta-x", crastoBottle, 2)).rejects.toThrow();
    expect(jar.set).toEqual([]);
  });

  it("throws, changing nothing, when the cart's wines can't be read", async () => {
    api.use(
      answer("/cellar/sellers/quinta-x", aSeller()),
      refuse("/cellar/sellers/quinta-x/wines", 500, "internal"),
    );
    inCart(aLine());

    await expect(changeQuantity("quinta-x", crastoBottle, 2)).rejects.toThrow();
    expect(jar.set).toEqual([]);
  });
});
