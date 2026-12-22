import { describe, expect, it } from "vitest";
import {
  added,
  type CartWine,
  cookieValueOf,
  type Line,
  linesOf,
  withoutGone,
} from "@/features/cart/model/cart";

const crasto = "0190a4c2-0000-7000-8000-000000000001";
const vallado = "0190a4c2-0000-7000-8000-000000000002";

function aLine(line: Partial<Line> = {}): Line {
  return { wineId: crasto, volumeMl: 750, units: 1, quantity: 1, ...line };
}

describe("the cookie's value", () => {
  it("is each line as wine.ml.units.quantity, the wine's id in 22 characters, joined by ~", () => {
    const value = cookieValueOf([
      aLine({ quantity: 6 }),
      aLine({ wineId: vallado, volumeMl: 750, units: 6, quantity: 2 }),
    ]);

    expect(value).toBe("AZCkwgAAcACAAAAAAAAAAQ.750.1.6~AZCkwgAAcACAAAAAAAAAAg.750.6.2");
  });

  it("is read back as the lines it was written from, in their order", () => {
    const lines = [aLine({ wineId: vallado, quantity: 99 }), aLine({ volumeMl: 1500 })];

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

describe("adding a line", () => {
  it("adds a new format at the end", () => {
    const lines = [aLine()];

    expect(added(lines, aLine({ volumeMl: 1500, quantity: 2 }))).toEqual([
      aLine(),
      aLine({ volumeMl: 1500, quantity: 2 }),
    ]);
  });

  it("adds to a format already in the cart, which keeps its place", () => {
    const lines = [aLine({ quantity: 6 }), aLine({ wineId: vallado })];

    expect(added(lines, aLine({ quantity: 3 }))).toEqual([
      aLine({ quantity: 9 }),
      aLine({ wineId: vallado }),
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
  const wines: CartWine[] = [{ id: crasto, offers: [{ volumeMl: 750, units: 1 }] }];

  it("leave out a wine the API didn't answer, no longer published", () => {
    expect(withoutGone([aLine(), aLine({ wineId: vallado })], wines)).toEqual([aLine()]);
  });

  it("leave out a format the wine no longer has, by its size or its units", () => {
    const lines = [aLine({ volumeMl: 1500 }), aLine(), aLine({ units: 6 })];

    expect(withoutGone(lines, wines)).toEqual([aLine()]);
  });
});
