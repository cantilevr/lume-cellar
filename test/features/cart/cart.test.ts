import { describe, expect, it } from "vitest";
import {
  added,
  cartOf,
  type CartWine,
  cookieValueOf,
  type Line,
  linesOf,
  withoutGone,
} from "@/features/cart/model/cart";

const CRASTO = "0190a4c2-0000-7000-8000-000000000001";
const VALLADO = "0190a4c2-0000-7000-8000-000000000002";

function aLine(line: Partial<Line> = {}): Line {
  return { wineId: CRASTO, volumeMl: 750, units: 1, quantity: 1, ...line };
}

const euros = (cents: number) => ({ cents, currency: "EUR" });

function aCartWine(wine: Partial<CartWine> = {}): CartWine {
  return {
    id: CRASTO,
    producer: "Quinta do Crasto",
    name: "Crasto Superior",
    vintage: 2020,
    photoUrl: null,
    offers: [{ volumeMl: 750, units: 1, price: euros(1850) }],
    ...wine,
  };
}

describe("the cookie's value", () => {
  it("is each line as wine.ml.units.quantity, the wine's id in 22 characters, joined by ~", () => {
    const value = cookieValueOf([
      aLine({ quantity: 6 }),
      aLine({ wineId: VALLADO, volumeMl: 750, units: 6, quantity: 2 }),
    ]);

    expect(value).toBe("AZCkwgAAcACAAAAAAAAAAQ.750.1.6~AZCkwgAAcACAAAAAAAAAAg.750.6.2");
  });

  it("is read back as the lines it was written from, in their order", () => {
    const lines = [aLine({ wineId: VALLADO, quantity: 99 }), aLine({ volumeMl: 1500 })];

    expect(linesOf(cookieValueOf(lines))).toEqual(lines);
  });

  it("is no lines when there's no cookie", () => {
    expect(linesOf(undefined)).toEqual([]);
    expect(linesOf("")).toEqual([]);
  });

  it("keeps 20 lines well under a browser's 4 KB", () => {
    const lines = Array.from({ length: 20 }, (_, n) =>
      aLine({ volumeMl: 1000 + n, units: 12, quantity: 99 }),
    );

    expect(cookieValueOf(lines).length).toBeLessThan(800);
  });
});

describe("reading the cookie strictly", () => {
  const id = "AZCkwgAAcACAAAAAAAAAAQ";

  it.each([
    ["isn't lines at all", "not a cart"],
    ["has an empty line", `${id}.750.1.6~~${id}.1500.1.1`],
    ["ends with ~", `${id}.750.1.6~`],
    ["has a field too few", `${id}.750.6`],
    ["has a field too many", `${id}.750.1.6.1`],
    ["has an id that isn't 22 characters", "AZCkwgAAcACAAAAAAAAA.750.1.6"],
    ["has an id with a character base64url hasn't", "AZCkwgAAcACAAAAAAAAA+Q.750.1.6"],
    ["has an id spelled with its unused bits set", "AZCkwgAAcACAAAAAAAAAAR.750.1.6"],
    ["has millilitres at 0", `${id}.0.1.6`],
    ["has millilitres below 0", `${id}.-750.1.6`],
    ["has millilitres that aren't whole", `${id}.750,5.1.6`],
    ["has millilitres in another notation", `${id}.7e2.1.6`],
    ["has millilitres with a leading zero", `${id}.0750.1.6`],
    ["has millilitres beyond a safe integer", `${id}.9007199254740993.1.6`],
    ["has units at 0", `${id}.750.0.6`],
    ["has units in hexadecimal", `${id}.750.0x6.6`],
    ["has a quantity at 0", `${id}.750.1.0`],
    ["has a quantity of 100", `${id}.750.1.100`],
    ["has a quantity that isn't whole", `${id}.750.1.1,5`],
    ["has a quantity with a space", `${id}.750.1. 6`],
  ])("is an empty cart when it %s", (_, value) => {
    expect(linesOf(value)).toEqual([]);
  });

  it("is an empty cart, as a whole, when one line of several breaks a rule", () => {
    expect(linesOf(`${id}.750.1.6~${id}.1500.1.0`)).toEqual([]);
  });

  const lines = (count: number) =>
    Array.from({ length: count }, (_, n) => aLine({ volumeMl: 100 + n }));

  it("reads 20 lines", () => {
    expect(linesOf(cookieValueOf(lines(20)))).toEqual(lines(20));
  });

  it("is an empty cart beyond 20 lines", () => {
    expect(linesOf(cookieValueOf(lines(21)))).toEqual([]);
  });

  it("reads a line at 99 and large sizes", () => {
    const line = aLine({ volumeMl: 18000, units: 24, quantity: 99 });

    expect(linesOf(cookieValueOf([line]))).toEqual([line]);
  });

  it("makes two lines for the same format one, in the first one's place, summed", () => {
    const value = cookieValueOf([
      aLine({ quantity: 6 }),
      aLine({ wineId: VALLADO }),
      aLine({ quantity: 3 }),
    ]);

    expect(linesOf(value)).toEqual([aLine({ quantity: 9 }), aLine({ wineId: VALLADO })]);
  });

  it("sums two lines for the same format up to 99", () => {
    const value = cookieValueOf([aLine({ quantity: 90 }), aLine({ quantity: 20 })]);

    expect(linesOf(value)).toEqual([aLine({ quantity: 99 })]);
  });

  it("keeps formats of the same wine apart", () => {
    const value = cookieValueOf([aLine(), aLine({ units: 6 }), aLine({ volumeMl: 1500 })]);

    expect(linesOf(value)).toEqual([aLine(), aLine({ units: 6 }), aLine({ volumeMl: 1500 })]);
  });
});

describe("adding a line", () => {
  it("adds a new format at the end", () => {
    const lines = [aLine()];

    expect(added(lines, aLine({ volumeMl: 1500, quantity: 2 }))).toEqual([
      aLine(),
      aLine({ volumeMl: 1500, quantity: 2 }),
    ]);
  });

  it("adds to a format already in the cart, which keeps its place", () => {
    const lines = [aLine({ quantity: 6 }), aLine({ wineId: VALLADO })];

    expect(added(lines, aLine({ quantity: 3 }))).toEqual([
      aLine({ quantity: 9 }),
      aLine({ wineId: VALLADO }),
    ]);
  });

  it("tells formats apart by their size and units", () => {
    const lines = [aLine({ units: 6 })];

    expect(added(lines, aLine())).toEqual([aLine({ units: 6 }), aLine()]);
  });

  it("adds nothing to a line already at 99", () => {
    expect(added([aLine({ quantity: 99 })], aLine())).toBe("at most");
  });

  it("adds up to 99", () => {
    expect(added([aLine({ quantity: 90 })], aLine({ quantity: 20 }))).toEqual([
      aLine({ quantity: 99 }),
    ]);
  });

  const full = Array.from({ length: 20 }, (_, n) => aLine({ volumeMl: 100 + n }));

  it("adds no 21st line", () => {
    expect(added(full, aLine({ volumeMl: 750 }))).toBe("full");
  });

  it("still adds to a line of a full cart", () => {
    expect(added(full, aLine({ volumeMl: 100, quantity: 2 }))?.[0]).toEqual(
      aLine({ volumeMl: 100, quantity: 3 }),
    );
  });
});

describe("the lines still offered", () => {
  const wines = [aCartWine()];

  it("leave out a wine the API didn't answer, no longer published", () => {
    expect(withoutGone([aLine(), aLine({ wineId: VALLADO })], wines)).toEqual([aLine()]);
  });

  it("leave out a format the wine no longer has, by its size or its units", () => {
    const lines = [aLine({ volumeMl: 1500 }), aLine(), aLine({ units: 6 })];

    expect(withoutGone(lines, wines)).toEqual([aLine()]);
  });
});

describe("the cart as it is now", () => {
  const bottle = { volumeMl: 750, units: 1, price: euros(1850) };
  const magnum = { volumeMl: 1500, units: 1, price: euros(4200) };

  const crastoWine = aCartWine({ offers: [bottle, magnum] });
  const valladoWine = aCartWine({
    id: VALLADO,
    producer: "Vallado",
    name: "Tinto",
    offers: [bottle],
  });

  const named = ({ id, producer, name, vintage, photoUrl }: CartWine) => ({
    id,
    producer,
    name,
    vintage,
    photoUrl,
  });

  it("is the lines in the cookie's order, not the API's, each with its wine and format now", () => {
    const lines = [aLine({ wineId: VALLADO, quantity: 2 }), aLine({ volumeMl: 1500, quantity: 6 })];

    expect(cartOf(lines, [crastoWine, valladoWine]).lines).toEqual([
      { wine: named(valladoWine), offer: bottle, quantity: 2 },
      { wine: named(crastoWine), offer: magnum, quantity: 6 },
    ]);
  });

  it("totals each line's quantity times its format's price today", () => {
    const lines = [aLine({ quantity: 6 }), aLine({ volumeMl: 1500, quantity: 1 })];

    expect(cartOf(lines, [crastoWine]).total).toEqual(euros(6 * 1850 + 4200));
  });

  it("leaves out a wine no longer published and a format no longer offered, from the total too, saying so", () => {
    const lines = [aLine({ wineId: VALLADO }), aLine({ units: 6 }), aLine({ quantity: 2 })];

    expect(cartOf(lines, [crastoWine])).toEqual({
      lines: [{ wine: named(crastoWine), offer: bottle, quantity: 2 }],
      total: euros(3700),
      dropped: true,
    });
  });

  it("is empty, with a total of nothing, when every line is gone, saying so", () => {
    expect(cartOf([aLine({ wineId: VALLADO })], [crastoWine])).toEqual({
      lines: [],
      total: euros(0),
      dropped: true,
    });
  });

  it("says nothing was dropped when every line is offered, or there are none", () => {
    expect(cartOf([aLine()], [crastoWine]).dropped).toBe(false);
    expect(cartOf([], []).dropped).toBe(false);
  });
});
