// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AddAnswer, AddFormat } from "@/features/wine";
import { AddToCart } from "@/features/wine/components/add-to-cart";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const format = { wineId: "0190a4c2-0000-7000-8000-000000000001", volumeMl: 750, units: 1 };

const words = {
  quantity: "Quantity",
  decrease: "One less",
  increase: "One more",
  add: "Add to cart",
  added: "Added",
  failed: "Couldn't update the cart. Try again.",
};

function renderAdd(addToCart: AddFormat) {
  render(<AddToCart format={format} addToCart={addToCart} disabled={false} words={words} />);
}

function quantity() {
  return screen.getByRole<HTMLInputElement>("spinbutton", { name: "Quantity" });
}

async function add() {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Add to cart" }));
  });
}

describe("Add", () => {
  it("adds the format in the stepper's quantity", async () => {
    const addToCart = vi.fn<AddFormat>(async () => "added");
    renderAdd(addToCart);
    fireEvent.change(quantity(), { target: { value: "6" } });

    await add();

    expect(addToCart).toHaveBeenCalledWith(format, 6);
  });

  it('says "Added" in a polite status for 3 seconds, and the quantity stays', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    renderAdd(async () => "added");
    fireEvent.change(quantity(), { target: { value: "6" } });

    await add();

    expect(screen.getByRole("status")).toHaveProperty("textContent", "Added");
    expect(quantity().value).toBe("6");
    await act(async () => vi.advanceTimersByTime(2900));
    expect(screen.getByRole("status")).toHaveProperty("textContent", "Added");
    await act(async () => vi.advanceTimersByTime(100));
    expect(screen.getByRole("status")).toHaveProperty("textContent", "");
  });

  it("says nothing for an Add that changed nothing", async () => {
    renderAdd(async () => "unchanged");

    await add();

    expect(screen.getByRole("status")).toHaveProperty("textContent", "");
  });

  it('shows no "Added" for an unchanged Add right after one that added', async () => {
    const answers: ("added" | "unchanged")[] = ["added", "unchanged"];
    renderAdd(async () => answers.shift() ?? "unchanged");

    await add();
    expect(screen.getByRole("status")).toHaveProperty("textContent", "Added");
    await add();

    expect(screen.getByRole("status")).toHaveProperty("textContent", "");
  });

  it('says nothing while a second Add adds, then "Added" again, so it\'s heard again', async () => {
    let finish = () => {};
    const answers = [Promise.resolve<AddAnswer>("added")];
    renderAdd(() => answers.shift() ?? new Promise((resolve) => (finish = () => resolve("added"))));

    await add();
    await add();

    expect(screen.getByRole("status")).toHaveProperty("textContent", "");
    await act(async () => finish());
    expect(screen.getByRole("status")).toHaveProperty("textContent", "Added");
  });

  it('says it couldn\'t update the cart when the action fails, without "Added"', async () => {
    const answers: (() => Promise<AddAnswer>)[] = [
      async () => "added",
      async () => {
        throw new Error("failed");
      },
    ];
    renderAdd(() => (answers.shift() ?? (async () => "unchanged"))());

    await add();
    await add();

    expect(screen.getByRole("status")).toHaveProperty(
      "textContent",
      "Couldn't update the cart. Try again.",
    );
  });

  it("says it until the next try, which clears it", async () => {
    let finish = () => {};
    const answers: (() => Promise<AddAnswer>)[] = [
      async () => {
        throw new Error("failed");
      },
      () => new Promise((resolve) => (finish = () => resolve("unchanged"))),
    ];
    renderAdd(() => (answers.shift() ?? (async () => "unchanged"))());

    await add();
    expect(screen.getByRole("status")).toHaveProperty(
      "textContent",
      "Couldn't update the cart. Try again.",
    );
    await add();
    await act(async () => finish());

    expect(screen.getByRole("status")).toHaveProperty("textContent", "");
  });

  it("is disabled while it adds, so one press adds once", async () => {
    let finish = () => {};
    renderAdd(() => new Promise((resolve) => (finish = () => resolve("added"))));

    await add();

    expect(screen.getByRole("button", { name: "Add to cart" })).toHaveProperty("disabled", true);
    await act(async () => finish());
    expect(screen.getByRole("button", { name: "Add to cart" })).toHaveProperty("disabled", false);
  });
});

describe("the stepper", () => {
  it("starts at 1, a number from 1 to 99 named quantity", () => {
    renderAdd(async () => "added");

    expect(quantity()).toMatchObject({ value: "1", name: "quantity", min: "1", max: "99" });
  });

  it("goes up and down by one, not below 1", () => {
    renderAdd(async () => "added");

    fireEvent.click(screen.getByRole("button", { name: "One more" }));
    fireEvent.click(screen.getByRole("button", { name: "One more" }));
    expect(quantity().value).toBe("3");
    fireEvent.click(screen.getByRole("button", { name: "One less" }));
    expect(quantity().value).toBe("2");
    fireEvent.click(screen.getByRole("button", { name: "One less" }));
    fireEvent.click(screen.getByRole("button", { name: "One less" }));
    expect(quantity().value).toBe("1");
  });

  it("can't go above 99: its plus is disabled there", () => {
    renderAdd(async () => "added");

    fireEvent.change(quantity(), { target: { value: "98" } });
    fireEvent.click(screen.getByRole("button", { name: "One more" }));

    expect(quantity().value).toBe("99");
    expect(screen.getByRole("button", { name: "One more" })).toHaveProperty("disabled", true);
  });
});
