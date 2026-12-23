// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CartChanges, SendButton } from "@/features/cart/components/cart-changes";
import { CartQuantity, type ChangeQuantity } from "@/features/cart/components/cart-quantity";

afterEach(cleanup);

const format = { wineId: "0190a4c2-0000-7000-8000-000000000001", volumeMl: 750, units: 1 };

const words = {
  quantity: "Quantity",
  decrease: "One less",
  increase: "One more",
  failed: "Couldn't update the cart. Try again.",
};

const SEND = "https://wa.me/351912345678?text=6";

function renderCart(changeQuantity: ChangeQuantity) {
  render(
    <CartChanges>
      <CartQuantity format={format} quantity={6} changeQuantity={changeQuantity} words={words} />
      <SendButton href={SEND}>Send on WhatsApp</SendButton>
    </CartChanges>,
  );
}

function send() {
  return screen.getByRole("link", { name: "Send on WhatsApp" });
}

async function press() {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "One more" }));
  });
}

describe("Send on WhatsApp beside a line's change", () => {
  it("is a link to the message while nothing is changing", () => {
    renderCart(async () => {});

    expect(send().getAttribute("href")).toBe(SEND);
    expect(send().getAttribute("aria-disabled")).toBeNull();
  });

  for (const [how, end] of [
    ["is done", (finish: () => void) => finish()],
    ["fails", (_: () => void, fail: () => void) => fail()],
  ] as const) {
    it(`is disabled, with no address, until the change ${how}`, async () => {
      let finish = () => {};
      let fail = () => {};
      renderCart(
        () =>
          new Promise((resolve, reject) => {
            finish = resolve;
            fail = () => reject(new Error("failed"));
          }),
      );

      await press();
      expect(send().getAttribute("aria-disabled")).toBe("true");
      expect(send().getAttribute("href")).toBeNull();
      await act(async () => end(finish, fail));

      expect(send().getAttribute("href")).toBe(SEND);
      expect(send().getAttribute("aria-disabled")).toBeNull();
    });
  }
});
