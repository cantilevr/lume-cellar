import type { OfferResponse, PublicWineResponse } from "@cantilevr/lume-api-client";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { answer, api, apiUrl, refuse, useApi } from "../../api";
import { aSeller } from "../../builders/seller";
import { aPublicWine, aWinePage } from "../../builders/wine";
import { addToCart } from "@/features/cart";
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

const crasto = "0190a4c2-0000-7000-8000-000000000001";
const vallado = "0190a4c2-0000-7000-8000-000000000002";
const bottle: OfferResponse = { units: 1, volumeMl: 750, price: { cents: 1850, currency: "EUR" } };
const magnum: OfferResponse = { units: 1, volumeMl: 1500, price: { cents: 4200, currency: "EUR" } };

function aLine(line: Partial<Line> = {}): Line {
  return { wineId: crasto, volumeMl: 750, units: 1, quantity: 1, ...line };
}

function inCart(...lines: Line[]) {
  jar.value = cookieValueOf(lines);
}

/** The seller, with WhatsApp, and these wines published, answering `?ids=` as the API does. */
function published(...wines: PublicWineResponse[]) {
  const asked: URLSearchParams[] = [];
  api.use(
    answer("/cellar/sellers/quinta-x", aSeller()),
    http.get(`${apiUrl}/cellar/sellers/quinta-x/wines`, ({ request }) => {
      const query = new URL(request.url).searchParams;
      asked.push(query);
      const ids = query.getAll("ids").flatMap((ids) => ids.split(","));
      return HttpResponse.json(aWinePage(wines.filter(({ id }) => ids.includes(id))));
    }),
  );
  return asked;
}

/** Nothing written, and the page rendered again, to show the wine as it is now. */
function unchanged() {
  expect(jar.set).toEqual([]);
  expect(refresh).toHaveBeenCalledOnce();
}

function written() {
  expect(jar.set).toHaveLength(1);
  return linesOf(jar.set[0]?.value);
}

const crastoWine = aPublicWine({ id: crasto, offers: [bottle, magnum] });
const valladoWine = aPublicWine({ id: vallado, offers: [bottle] });

describe("adding a format", () => {
  it("puts that many in the seller's cart", async () => {
    published(crastoWine);

    expect(await addToCart("quinta-x", { wineId: crasto, volumeMl: 750, units: 1 }, 6)).toBe(
      "added",
    );

    expect(written()).toEqual([aLine({ quantity: 6 })]);
    // Setting the cookie renders the page again.
    expect(refresh).not.toHaveBeenCalled();
  });

  it("writes the cart for that seller's pages only, for 30 days, out of the browser's scripts", async () => {
    published(crastoWine);

    await addToCart("quinta-x", { wineId: crasto, volumeMl: 750, units: 1 }, 1);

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

  it("adds to a format already in the cart, up to 99, and the line keeps its place", async () => {
    published(crastoWine, valladoWine);
    inCart(aLine({ quantity: 90 }), aLine({ wineId: vallado }));

    await addToCart("quinta-x", { wineId: crasto, volumeMl: 750, units: 1 }, 20);

    expect(written()).toEqual([aLine({ quantity: 99 }), aLine({ wineId: vallado })]);
  });

  it("adds another format of a wine in the cart as a line of its own, at the end", async () => {
    published(crastoWine);
    inCart(aLine());

    await addToCart("quinta-x", { wineId: crasto, volumeMl: 1500, units: 1 }, 2);

    expect(written()).toEqual([aLine(), aLine({ volumeMl: 1500, quantity: 2 })]);
  });

  it("reads the cart's wines and the new one in one call, each once, a page of 50", async () => {
    const asked = published(crastoWine, valladoWine);
    inCart(aLine(), aLine({ volumeMl: 1500 }), aLine({ wineId: vallado }));

    await addToCart("quinta-x", { wineId: crasto, volumeMl: 750, units: 1 }, 1);

    expect(asked).toHaveLength(1);
    expect(asked[0]?.get("limit")).toBe("50");
    expect(asked[0]?.getAll("ids").flatMap((ids) => ids.split(","))).toEqual([crasto, vallado]);
  });

  it("writes the cart without the lines no longer offered", async () => {
    published(crastoWine);
    inCart(aLine({ wineId: vallado }), aLine({ volumeMl: 375 }), aLine({ volumeMl: 1500 }));

    await addToCart("quinta-x", { wineId: crasto, volumeMl: 750, units: 1 }, 1);

    expect(written()).toEqual([aLine({ volumeMl: 1500 }), aLine()]);
  });

  it("replaces a cart cookie that breaks a rule with the line added", async () => {
    published(crastoWine, valladoWine);
    jar.value = `${cookieValueOf([aLine({ wineId: vallado })])}~not a line`;

    await addToCart("quinta-x", { wineId: crasto, volumeMl: 750, units: 1 }, 2);

    expect(written()).toEqual([aLine({ quantity: 2 })]);
  });

  it("writes two lines of the cookie for the same format as one", async () => {
    published(crastoWine, valladoWine);
    inCart(aLine({ quantity: 6 }), aLine({ wineId: vallado }), aLine({ quantity: 3 }));

    await addToCart("quinta-x", { wineId: vallado, volumeMl: 750, units: 1 }, 1);

    expect(written()).toEqual([aLine({ quantity: 9 }), aLine({ wineId: vallado, quantity: 2 })]);
  });

  it("names the wine by its id in lowercase, as the API answers it", async () => {
    published(crastoWine);

    await addToCart("quinta-x", { wineId: crasto.toUpperCase(), volumeMl: 750, units: 1 }, 1);

    expect(written()).toEqual([aLine()]);
  });

  it("still adds to a line of a full cart", async () => {
    const formats = Array.from({ length: 20 }, (_, n): OfferResponse => ({
      ...bottle,
      volumeMl: 100 + n,
    }));
    published(aPublicWine({ id: crasto, offers: formats }));
    inCart(...formats.map(({ volumeMl }) => aLine({ volumeMl })));

    expect(await addToCart("quinta-x", { wineId: crasto, volumeMl: 100, units: 1 }, 1)).toBe(
      "added",
    );
    expect(written()[0]).toEqual(aLine({ volumeMl: 100, quantity: 2 }));
  });
});

describe("an Add that changes nothing", () => {
  it("is a format the wine doesn't have", async () => {
    published(crastoWine);

    expect(await addToCart("quinta-x", { wineId: crasto, volumeMl: 750, units: 6 }, 1)).toBe(
      "unchanged",
    );
    unchanged();
  });

  it("is a format already at 99 in the cart, the cookie left as it is", async () => {
    published(crastoWine);
    inCart(aLine({ quantity: 99 }));

    expect(await addToCart("quinta-x", { wineId: crasto, volumeMl: 750, units: 1 }, 1)).toBe(
      "unchanged",
    );
    unchanged();
  });

  it("is a wine no longer published", async () => {
    published(valladoWine);

    expect(await addToCart("quinta-x", { wineId: crasto, volumeMl: 750, units: 1 }, 1)).toBe(
      "unchanged",
    );
    unchanged();
  });

  it("is a new line when 20 still offered are in the cart", async () => {
    const formats = Array.from({ length: 20 }, (_, n): OfferResponse => ({
      ...bottle,
      volumeMl: 100 + n,
    }));
    published(aPublicWine({ id: crasto, offers: [...formats, bottle] }));
    inCart(...formats.map(({ volumeMl }) => aLine({ volumeMl })));

    expect(await addToCart("quinta-x", { wineId: crasto, volumeMl: 750, units: 1 }, 1)).toBe(
      "unchanged",
    );
    unchanged();
  });

  it("is a seller without WhatsApp, reading no wines", async () => {
    api.use(answer("/cellar/sellers/quinta-x", aSeller({ whatsapp: null })));

    expect(await addToCart("quinta-x", { wineId: crasto, volumeMl: 750, units: 1 }, 1)).toBe(
      "unchanged",
    );
    unchanged();
  });

  it("is a seller the API no longer answers, as when its Cellar is off", async () => {
    api.use(refuse("/cellar/sellers/quinta-x", 404, "cellar.seller.not_found"));

    expect(await addToCart("quinta-x", { wineId: crasto, volumeMl: 750, units: 1 }, 1)).toBe(
      "unchanged",
    );
    unchanged();
  });

  // The arguments come from the browser, whatever their types say: each is refused calling nothing.
  for (const [why, address, format, quantity] of [
    ["a quantity of 0", "quinta-x", { wineId: crasto, volumeMl: 750, units: 1 }, 0],
    ["a quantity of 100", "quinta-x", { wineId: crasto, volumeMl: 750, units: 1 }, 100],
    ["a quantity that isn't whole", "quinta-x", { wineId: crasto, volumeMl: 750, units: 1 }, 1.5],
    [
      "a quantity that isn't a number",
      "quinta-x",
      { wineId: crasto, volumeMl: 750, units: 1 },
      NaN,
    ],
    ["a wine id that isn't a UUID", "quinta-x", { wineId: "crasto", volumeMl: 750, units: 1 }, 1],
    ["no size", "quinta-x", { wineId: crasto, volumeMl: 0, units: 1 }, 1],
    ["units that aren't whole", "quinta-x", { wineId: crasto, volumeMl: 750, units: 0.5 }, 1],
    ["no format", "quinta-x", null, 1],
    ["an address that isn't one", "../x", { wineId: crasto, volumeMl: 750, units: 1 }, 1],
    [
      "an address not in its normal form",
      "Quinta-X",
      { wineId: crasto, volumeMl: 750, units: 1 },
      1,
    ],
  ] as const) {
    it(`is ${why}`, async () => {
      expect(
        await addToCart(address, format as unknown as Parameters<typeof addToCart>[1], quantity),
      ).toBe("unchanged");
      unchanged();
    });
  }
});

describe("an Add when the API can't be read", () => {
  it("throws, changing nothing, when the seller can't be read", async () => {
    api.use(refuse("/cellar/sellers/quinta-x", 503, "unavailable"));
    inCart(aLine());

    await expect(
      addToCart("quinta-x", { wineId: crasto, volumeMl: 750, units: 1 }, 1),
    ).rejects.toThrow();
    expect(jar.set).toEqual([]);
  });

  it("throws, changing nothing, when the cart's wines can't be read", async () => {
    api.use(
      answer("/cellar/sellers/quinta-x", aSeller()),
      refuse("/cellar/sellers/quinta-x/wines", 500, "internal"),
    );
    inCart(aLine());

    await expect(
      addToCart("quinta-x", { wineId: crasto, volumeMl: 750, units: 1 }, 1),
    ).rejects.toThrow();
    expect(jar.set).toEqual([]);
  });
});
