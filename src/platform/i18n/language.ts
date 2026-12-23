type Language = "pt" | "en";

const LANGUAGE_HEADER = "x-lume-language";

const LANGUAGE_COOKIE = "lume_lang";

const languageCookieOptions = {
  path: "/",
  maxAge: 180 * 24 * 60 * 60,
  httpOnly: true,
  secure: true,
  sameSite: "lax",
} as const;

const htmlLangs: Record<Language, string> = { pt: "pt-PT", en: "en-GB" };

type Asked = {
  query: string | null;
  cookie: string | undefined;
  acceptLanguage: string | null;
};

function languageAsked({ query, cookie, acceptLanguage }: Asked): Language {
  return languageNamed(query) ?? languageNamed(cookie) ?? languageAccepted(acceptLanguage);
}

function languageNamed(value: string | null | undefined): Language | undefined {
  return value === "pt" || value === "en" ? value : undefined;
}

function languageAccepted(acceptLanguage: string | null): Language {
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

function choiceUrl(pathAndQuery: string, language: Language) {
  const start = pathAndQuery.indexOf("?");
  const path = start === -1 ? pathAndQuery : pathAndQuery.slice(0, start);
  const query = new URLSearchParams(start === -1 ? "" : pathAndQuery.slice(start));

  query.set("lang", language);
  query.set("choose", "1");
  return `${path}?${query.toString()}`;
}

function htmlLangOf(language: Language) {
  return htmlLangs[language];
}

export {
  choiceUrl,
  htmlLangOf,
  type Language,
  LANGUAGE_COOKIE,
  LANGUAGE_HEADER,
  languageAccepted,
  languageAsked,
  languageCookieOptions,
  languageNamed,
};
