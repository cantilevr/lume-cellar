import { describe, expect, it } from "vitest";
import { languageInUrl } from "@/platform/i18n/address";

describe("languageInUrl", () => {
  it("reads ?lang=, and gives the address without it, keeping the rest of the query", () => {
    expect(languageInUrl("/quinta-x?grape=Baga&lang=en&region=Douro")).toEqual({
      language: "en",
      without: "/quinta-x?grape=Baga&region=Douro",
    });
  });

  it("gives the path alone when ?lang= was the whole query", () => {
    expect(languageInUrl("/quinta-x/0190a4c2?lang=pt")).toEqual({
      language: "pt",
      without: "/quinta-x/0190a4c2",
    });
  });

  it("names no language for a ?lang= that's neither, nor without one", () => {
    expect(languageInUrl("/quinta-x?lang=fr").language).toBeUndefined();
    expect(languageInUrl("/quinta-x?grape=Baga").language).toBeUndefined();
    expect(languageInUrl("/quinta-x")).toEqual({ without: "/quinta-x" });
  });
});
