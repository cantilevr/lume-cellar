import { describe, expect, it } from "vitest";
import { htmlLangOf, languageAccepted, languageAsked } from "@/platform/i18n/language";

describe("languageAsked", () => {
  it("is ?lang= first, over the cookie and Accept-Language", () => {
    expect(languageAsked({ query: "en", cookie: "pt", acceptLanguage: "pt-PT" })).toBe("en");
  });

  it("is the cookie without ?lang=, over Accept-Language", () => {
    expect(languageAsked({ query: null, cookie: "en", acceptLanguage: "pt-PT" })).toBe("en");
  });

  it("is Accept-Language's without ?lang= or the cookie", () => {
    expect(languageAsked({ query: null, cookie: undefined, acceptLanguage: "en-GB" })).toBe("en");
  });

  it.each([["fr"], ["EN"], ["en-GB"], [""]])(
    "ignores ?lang=%j and a cookie of %j, which name neither language",
    (value) => {
      expect(languageAsked({ query: value, cookie: value, acceptLanguage: "en-GB" })).toBe("en");
    },
  );
});

describe("languageAccepted", () => {
  it.each([
    ["en", "en"],
    ["pt", "pt"],
    ["en-US,en;q=0.9", "en"],
    ["pt-BR", "pt"],
    ["fr-FR, en;q=0.5, pt;q=0.8", "pt"],
    ["fr, de", "pt"],
    ["en;q=0, pt;q=0.1", "pt"],
    ["en;q=0", "pt"],
    ["EN;Q=0.1, pt;q=0.5", "pt"],
    ["", "pt"],
  ])("picks %j as %s", (header, language) => {
    expect(languageAccepted(header)).toBe(language);
  });

  it("is Portuguese without the header", () => {
    expect(languageAccepted(null)).toBe("pt");
  });
});

describe("htmlLangOf", () => {
  it("is pt-PT or en-GB", () => {
    expect(htmlLangOf("pt")).toBe("pt-PT");
    expect(htmlLangOf("en")).toBe("en-GB");
  });
});
