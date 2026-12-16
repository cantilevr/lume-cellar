import { describe, expect, it } from "vitest";
import { addressOf, languageInUrl } from "@/platform/i18n/address";
import { choiceUrl } from "@/platform/i18n/language";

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

describe("choiceUrl", () => {
  it("is the same address with ?lang= and choose=1, keeping the rest of the query", () => {
    expect(choiceUrl("/quinta-x?grape=Baga", "en")).toBe("/quinta-x?grape=Baga&lang=en&choose=1");
    expect(choiceUrl("/quinta-x/0190a4c2", "pt")).toBe("/quinta-x/0190a4c2?lang=pt&choose=1");
  });

  it("replaces the ?lang= the address had", () => {
    expect(choiceUrl("/quinta-x?lang=en&grape=Baga", "pt")).toBe(
      "/quinta-x?lang=pt&grape=Baga&choose=1",
    );
  });
});

describe("addressOf", () => {
  it("gives the first segment as typed, and its normal form: decoded, trimmed, in lowercase", () => {
    expect(addressOf("/quinta-x/0190a4c2")).toEqual({ typed: "quinta-x", normal: "quinta-x" });
    expect(addressOf("/Casa%2DFerreira")).toEqual({
      typed: "Casa%2DFerreira",
      normal: "casa-ferreira",
    });
    expect(addressOf("/%20Quinta-X%20")).toEqual({ typed: "%20Quinta-X%20", normal: "quinta-x" });
  });

  it("says a segment whose encoding isn't valid is undecodable", () => {
    expect(addressOf("/%E0")).toBe("undecodable");
    expect(addressOf("/%E0/x")).toBe("undecodable");
  });

  it("gives none for a segment that, decoded, isn't shaped as an address", () => {
    for (const path of [
      "/",
      "/_fail",
      "/%5Ffail",
      "/favicon.ico",
      "/..%2Fadmin",
      "/a%2Fb-c",
      "/%E2%84%AAasa-x", // the Kelvin sign, which toLowerCase() would make a k
      "/quinta-x%0A", // a newline, which trim() would remove
    ]) {
      expect(addressOf(path)).toBeUndefined();
    }
  });
});
