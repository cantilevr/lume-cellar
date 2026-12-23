// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CartChanges, SendButton } from "@/features/cart/components/cart-changes";
import { CartEmpty } from "@/features/cart/components/cart-empty";
import { CartRemove } from "@/features/cart/components/cart-remove";

afterEach(cleanup);

const format = { wineId: "0190a4c2-0000-7000-8000-000000000001", volumeMl: 750, units: 1 };

const FAILED = "Couldn't update the cart. Try again.";

const SEND = "https://wa.me/351912345678?text=6";

type Action = () => Promise<void>;

// Each control, given the action it sends: the line's Remove, bound to its format, and Empty.
const controls = [
  {
    name: "Remove",
    renderWith: (action: Action) =>
      render(
        <CartChanges>
          <CartRemove
            format={format}
            removeLine={(asked) => {
              expect(asked).toEqual(format);
              return action();
            }}
            words={{ remove: "Remove", failed: FAILED }}
          />
          <SendButton href={SEND}>Send on WhatsApp</SendButton>
        </CartChanges>,
      ),
  },
  {
    name: "Empty the cart",
    renderWith: (action: Action) =>
      render(
        <CartChanges>
          <SendButton href={SEND}>Send on WhatsApp</SendButton>
          <CartEmpty emptyCart={action} words={{ empty: "Empty the cart", failed: FAILED }} />
        </CartChanges>,
      ),
  },
] as const;

function button(name: string) {
  return screen.getByRole<HTMLButtonElement>("button", { name });
}

function status() {
  return screen.getByRole("status").textContent;
}

function send() {
  return screen.getByRole("link", { name: "Send on WhatsApp" });
}

async function press(name: string) {
  await act(async () => {
    fireEvent.click(button(name));
  });
}

// An action the test ends: `finish` as the server answering, `fail` as it failing or never answering.
function pending() {
  const ends = { finish: () => {}, fail: () => {} };
  const action = vi.fn(
    () =>
      new Promise<void>((resolve, reject) => {
        ends.finish = resolve;
        ends.fail = () => reject(new Error("failed"));
      }),
  );
  return { action, ends };
}

for (const { name, renderWith } of controls) {
  describe(name, () => {
    it("sends its action once, disabled while it's sent, and says nothing when it's done", async () => {
      const { action, ends } = pending();
      renderWith(action);

      await press(name);
      expect(button(name).disabled).toBe(true);
      await press(name);
      await act(async () => ends.finish());

      expect(action).toHaveBeenCalledOnce();
      expect(button(name).disabled).toBe(false);
      expect(status()).toBe("");
    });

    it("says it couldn't update the cart, in a polite status, when its action fails", async () => {
      renderWith(async () => {
        throw new Error("failed");
      });

      await press(name);

      expect(status()).toBe(FAILED);
    });

    it("says it until the next try, which empties it while it's sent", async () => {
      const { action, ends } = pending();
      renderWith(action);
      await press(name);
      await act(async () => ends.fail());
      expect(status()).toBe(FAILED);

      await press(name);
      expect(status()).toBe("");
      await act(async () => ends.finish());

      expect(status()).toBe("");
    });

    it("says it again, heard, when the next try fails too", async () => {
      const { action, ends } = pending();
      renderWith(action);
      await press(name);
      await act(async () => ends.fail());

      await press(name);
      expect(status()).toBe("");
      await act(async () => ends.fail());

      expect(status()).toBe(FAILED);
    });

    for (const [how, end] of [
      ["is done", "finish"],
      ["fails", "fail"],
    ] as const) {
      it(`disables Send, with no address, until it ${how}`, async () => {
        const { action, ends } = pending();
        renderWith(action);

        await press(name);
        expect(send().getAttribute("aria-disabled")).toBe("true");
        expect(send().getAttribute("href")).toBeNull();
        await act(async () => ends[end]());

        expect(send().getAttribute("href")).toBe(SEND);
      });
    }
  });
}
