import { beforeEach, describe, expect, it, vi } from "vitest";
import { useApi } from "../../api";
import { emptyCart } from "@/features/cart";

type Deleted = { name: string } & Record<string, unknown>;

const jar = { deleted: [] as Deleted[] };

vi.mock("next/headers", () => ({
  cookies: async () => ({
    delete: (options: Deleted) => {
      jar.deleted.push(options);
    },
  }),
}));

// Fails a test that calls the API.
useApi();

beforeEach(() => {
  jar.deleted = [];
});

describe("emptying the cart", () => {
  it("deletes that seller's own cart, on its path with its flags, calling nothing", async () => {
    await emptyCart("quinta-x");

    expect(jar.deleted).toEqual([
      { name: "lume_cart", path: "/quinta-x", httpOnly: true, secure: true, sameSite: "lax" },
    ]);
  });

  // The address comes from the browser, whatever its type says.
  for (const [why, address] of [
    ["an address that isn't one", "../x"],
    ["an address not in its normal form", "Quinta-X"],
    ["no address", undefined],
  ] as const) {
    it(`deletes nothing for ${why}`, async () => {
      await emptyCart(address as unknown as string);

      expect(jar.deleted).toEqual([]);
    });
  }
});
