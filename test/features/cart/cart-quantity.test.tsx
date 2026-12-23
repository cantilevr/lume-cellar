// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CartQuantity, type ChangeQuantity } from "@/features/cart/components/cart-quantity";

afterEach(cleanup);

const format = { wineId: "0190a4c2-0000-7000-8000-000000000001", volumeMl: 750, units: 1 };

const words = {
  quantity: "Quantity",
  decrease: "One less",
  increase: "One more",
  failed: "Couldn't update the cart. Try again.",
};

const FAILED = "Couldn't update the cart. Try again.";

// The line as the page renders it again: the quantity the action leaves the cart with.
function Line({ start, change }: { start: number; change: (quantity: number) => number }) {
  const [quantity, setQuantity] = useState(start);
  const changeQuantity: ChangeQuantity = async (_, next) => {
    setQuantity(change(next));
  };
  return (
    <CartQuantity
      format={format}
      quantity={quantity}
      changeQuantity={changeQuantity}
      words={words}
    />
  );
}

function renderQuantity(quantity: number, changeQuantity: ChangeQuantity) {
  render(
    <CartQuantity
      format={format}
      quantity={quantity}
      changeQuantity={changeQuantity}
      words={words}
    />,
  );
}

function field() {
  return screen.getByRole<HTMLInputElement>("spinbutton", { name: "Quantity" });
}

function button(name: "One less" | "One more") {
  return screen.getByRole<HTMLButtonElement>("button", { name });
}

async function press(name: "One less" | "One more") {
  await act(async () => {
    fireEvent.click(button(name));
  });
}

async function type(value: string) {
  await act(async () => {
    fireEvent.change(field(), { target: { value } });
  });
}

async function leave() {
  await act(async () => {
    fireEvent.blur(field());
  });
}

async function enter() {
  await act(async () => {
    fireEvent.submit(field().form as HTMLFormElement);
  });
}

describe("a line's quantity", () => {
  it("is the line's, a number from 1 to 99 named quantity", () => {
    renderQuantity(6, async () => {});

    expect(field()).toMatchObject({ value: "6", name: "quantity", min: "1", max: "99" });
  });

  it("sends one more and one less, the line's new quantity", async () => {
    const changeQuantity = vi.fn<ChangeQuantity>(async () => {});
    renderQuantity(6, changeQuantity);

    await press("One more");
    await press("One less");

    expect(changeQuantity.mock.calls).toEqual([
      [format, 7],
      [format, 5],
    ]);
  });

  for (const [how, send] of [
    ["leaving the field", leave],
    ["Enter", enter],
  ] as const) {
    it(`sends a quantity typed on ${how}, not as it's typed`, async () => {
      const changeQuantity = vi.fn<ChangeQuantity>(async () => {});
      renderQuantity(6, changeQuantity);

      await type("1");
      await type("12");
      expect(changeQuantity).not.toHaveBeenCalled();
      await send();

      expect(changeQuantity.mock.calls).toEqual([[format, 12]]);
    });
  }

  it("sends a quantity typed before a plus, then the plus from it", async () => {
    const change = vi.fn((next: number) => next);
    render(<Line start={6} change={change} />);

    await type("12");
    await press("One more");

    expect(change.mock.calls).toEqual([[13]]);
    expect(field().value).toBe("13");
  });

  for (const typed of ["", "0"]) {
    it(`steps from the line's own quantity after "${typed}" typed, which isn't one`, async () => {
      const change = vi.fn((next: number) => next);
      render(<Line start={6} change={change} />);

      await type(typed);
      await press("One more");

      expect(change.mock.calls).toEqual([[7]]);
    });
  }

  it("keeps its minus after an emptied field, and its plus after 100, stepping from the line's own", async () => {
    const change = vi.fn((next: number) => next);
    render(<Line start={6} change={change} />);

    await type("");
    expect(button("One less").disabled).toBe(false);
    await press("One less");
    await type("100");
    expect(button("One more").disabled).toBe(false);
    await press("One more");

    expect(change.mock.calls).toEqual([[5], [6]]);
  });

  it("sends nothing for the line's own quantity typed again", async () => {
    const changeQuantity = vi.fn<ChangeQuantity>(async () => {});
    renderQuantity(6, changeQuantity);

    await type("6");
    await leave();

    expect(changeQuantity).not.toHaveBeenCalled();
  });

  it("shows the new quantity while it's sent", async () => {
    let finish = () => {};
    renderQuantity(6, () => new Promise((resolve) => (finish = resolve)));

    await press("One more");

    expect(field().value).toBe("7");
    await act(async () => finish());
  });

  it("is the cart's once the page renders again", async () => {
    render(<Line start={6} change={(next) => next} />);

    await press("One more");
    await type("40");
    await leave();

    expect(field().value).toBe("40");
  });

  it("goes back to the line's own for a change that changed nothing", async () => {
    render(<Line start={6} change={() => 6} />);

    await press("One more");

    expect(field().value).toBe("6");
  });

  it("has its minus disabled at 1, and its plus at 99", async () => {
    render(<Line start={2} change={(next) => next} />);

    await press("One less");
    expect(button("One less").disabled).toBe(true);

    await type("99");
    await leave();
    expect(button("One more").disabled).toBe(true);
    expect(button("One less").disabled).toBe(false);
  });

  it("sends nothing again on leaving the field after Enter", async () => {
    const change = vi.fn((next: number) => next);
    render(<Line start={6} change={change} />);

    await type("12");
    await enter();
    await leave();

    expect(change.mock.calls).toEqual([[12]]);
  });

  for (const typed of ["", "0", "100", "1.5", "-3"]) {
    it(`sends nothing for "${typed}", which isn't a quantity, and shows it until the field is left`, async () => {
      const changeQuantity = vi.fn<ChangeQuantity>(async () => {});
      renderQuantity(6, changeQuantity);

      await type(typed);
      expect(field().value).toBe(typed);
      await leave();

      expect(changeQuantity).not.toHaveBeenCalled();
      expect(field().value).toBe("6");
    });
  }
});

describe("a change when its action fails", () => {
  it("says it couldn't update the cart, in a polite status, and the line's quantity stays", async () => {
    renderQuantity(6, async () => {
      throw new Error("failed");
    });

    await press("One more");

    expect(screen.getByRole("status")).toHaveProperty("textContent", FAILED);
    expect(field().value).toBe("6");
  });

  it("says it until the next try, which clears it", async () => {
    const answers: (() => Promise<void>)[] = [
      async () => {
        throw new Error("failed");
      },
    ];
    renderQuantity(6, () => (answers.shift() ?? (async () => {}))());

    await press("One more");
    expect(screen.getByRole("status")).toHaveProperty("textContent", FAILED);
    await press("One more");

    expect(screen.getByRole("status")).toHaveProperty("textContent", "");
  });

  it("empties it while the next try is sent, and says it again, heard, when that fails too", async () => {
    let fail = () => {};
    const answers: (() => Promise<void>)[] = [
      async () => {
        throw new Error("failed");
      },
      () => new Promise((_, reject) => (fail = () => reject(new Error("failed")))),
    ];
    renderQuantity(6, () => (answers.shift() ?? (async () => {}))());

    await press("One more");
    expect(screen.getByRole("status")).toHaveProperty("textContent", FAILED);
    await press("One more");
    expect(screen.getByRole("status")).toHaveProperty("textContent", "");
    await act(async () => fail());

    expect(screen.getByRole("status")).toHaveProperty("textContent", FAILED);
  });
});
