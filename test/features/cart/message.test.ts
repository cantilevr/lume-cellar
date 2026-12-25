import { aSeller } from "@test/builders/seller";
import { describe, expect, it } from "vitest";
import { orderMessageOf } from "@/features/cart/message";
import { type Cart, cartOf, type CartWine, type Line } from "@/features/cart/model/cart";
import { whatsAppLink } from "@/features/shop";

const CRASTO = "0190a4c2-0000-7000-8000-000000000001";
const VALLADO = "0190a4c2-0000-7000-8000-000000000002";

const euros = (cents: number) => ({ cents, currency: "EUR" });
const bottle = { volumeMl: 750, units: 1, price: euros(1850) };
const magnum = { volumeMl: 1500, units: 1, price: euros(4200) };
const caseOfSix = { volumeMl: 750, units: 6, price: euros(10500) };

const wines: CartWine[] = [
  {
    id: CRASTO,
    producer: "Quinta do Crasto",
    name: "Reserva",
    vintage: 2019,
    photoUrl: null,
    offers: [bottle, caseOfSix],
  },
  {
    id: VALLADO,
    producer: "Vallado",
    name: "Tinto",
    vintage: null,
    photoUrl: null,
    offers: [magnum],
  },
];

function aCart(lines: Partial<Line>[]): Cart {
  return cartOf(
    lines.map((line) => ({ wineId: CRASTO, volumeMl: 750, units: 1, quantity: 1, ...line })),
    wines,
  );
}

const cart = aCart([
  { quantity: 6 },
  { wineId: VALLADO, volumeMl: 1500 },
  { units: 6, quantity: 2 },
]);

describe("the order's message", () => {
  it("greets the seller, then names each line: quantity, wine, vintage and format, no prices", () => {
    expect(orderMessageOf(aSeller({ name: "Quinta X" }), cart)).toBe(
      [
        "Olá Quinta X, gostaria de encomendar:",
        "- 6 x Quinta do Crasto Reserva 2019, 750 ml",
        "- 1 x Vallado Tinto, 1,5 l",
        "- 2 x Quinta do Crasto Reserva 2019, Caixa de 6 x 750 ml",
      ].join("\n"),
    );
  });

  it("is in the seller's main language, its labels and sizes too", () => {
    expect(orderMessageOf(aSeller({ name: "Quinta X", languages: ["en", "pt"] }), cart)).toBe(
      [
        "Hello Quinta X, I'd like to order:",
        "- 6 x Quinta do Crasto Reserva 2019, 750 ml",
        "- 1 x Vallado Tinto, 1.5 l",
        "- 2 x Quinta do Crasto Reserva 2019, Case of 6 x 750 ml",
      ].join("\n"),
    );
  });

  it("leaves out a line no longer offered", () => {
    const message = orderMessageOf(
      aSeller({ name: "Quinta X" }),
      aCart([{ volumeMl: 375 }, { wineId: VALLADO, volumeMl: 1500 }]),
    );

    expect(message).toBe(
      ["Olá Quinta X, gostaria de encomendar:", "- 1 x Vallado Tinto, 1,5 l"].join("\n"),
    );
  });

  it("is sent to the seller's number, digits only, URL-encoded", () => {
    const link = whatsAppLink(
      "+351 912 345 678",
      orderMessageOf(aSeller({ name: "Quinta X" }), cart),
    );

    expect(link).toMatch(/^https:\/\/wa\.me\/351912345678\?text=/);
    expect(new URL(link).searchParams.get("text")).toBe(
      orderMessageOf(aSeller({ name: "Quinta X" }), cart),
    );
    expect(link).toContain(
      "Ol%C3%A1%20Quinta%20X%2C%20gostaria%20de%20encomendar%3A%0A-%206%20x%20",
    );
  });
});
