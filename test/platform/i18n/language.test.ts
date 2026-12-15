import { describe, expect, it } from "vitest";
import { htmlLangOf, languageAsked } from "@/platform/i18n/language";

describe("languageAsked", () => {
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
    expect(languageAsked(header)).toBe(language);
  });

  it("is Portuguese without the header", () => {
    expect(languageAsked(null)).toBe("pt");
  });
});

describe("htmlLangOf", () => {
  it("is pt-PT or en-GB", () => {
    expect(htmlLangOf("pt")).toBe("pt-PT");
    expect(htmlLangOf("en")).toBe("en-GB");
  });
});
