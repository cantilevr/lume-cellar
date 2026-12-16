import { expect, it } from "vitest";
import { cataloguePath, withoutAfter } from "@/features/catalogue/model/address";

it("makes More wines' address: the filters, ?lang= and the cursor", () => {
  expect(cataloguePath("quinta-x", { region: "Dão", grape: "Baga" }, "en", "c 1")).toBe(
    "/quinta-x?region=D%C3%A3o&grape=Baga&lang=en&after=c+1",
  );
  expect(cataloguePath("quinta-x", {}, undefined, "c1")).toBe("/quinta-x?after=c1");
});

it("drops after from a page's query for its first page, keeping the rest as it was", () => {
  expect(withoutAfter("quinta-x", { grape: ["Baga", "Touriga"], after: "c1", lang: "pt" })).toBe(
    "/quinta-x?grape=Baga&grape=Touriga&lang=pt",
  );
  expect(withoutAfter("quinta-x", { after: "c1" })).toBe("/quinta-x");
});
