type Language = "pt" | "en";

const htmlLangs: Record<Language, string> = { pt: "pt-PT", en: "en-GB" };

function languageAsked(acceptLanguage: string | null): Language {
  const asked = (acceptLanguage ?? "")
    .toLowerCase()
    .split(",")
    .map(parseRange)
    .filter((range) => range.quality > 0)
    .sort((a, b) => b.quality - a.quality);
  return asked.map((range) => languageOf(range.tag)).find((language) => language) ?? "pt";
}

function parseRange(range: string) {
  const [tag = "", ...params] = range.trim().split(";");
  const q = params.map((param) => param.trim()).find((param) => param.startsWith("q="));
  const quality = q ? Number(q.slice(2)) : 1;
  return { tag: tag.trim(), quality: Number.isNaN(quality) ? 0 : quality };
}

function languageOf(tag: string): Language | undefined {
  const primary = tag.split("-")[0];
  if (primary === "pt" || primary === "en") return primary;
  return undefined;
}

function htmlLangOf(language: Language) {
  return htmlLangs[language];
}

export { htmlLangOf, type Language, languageAsked };
