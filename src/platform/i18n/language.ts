type Language = "pt" | "en";

/** The header the proxy passes the language asked in, for `app/i18n.ts`. */
const languageHeader = "x-lume-language";

/** The cookie that keeps the language a buyer chose with the switch. */
const languageCookie = "lume_lang";

/**
 * The `lume_lang` cookie's attributes: kept 180 days, read only by the server, sent only over HTTPS,
 * and on a link from another site, as a buyer arriving from WhatsApp follows.
 */
const languageCookieOptions = {
  path: "/",
  maxAge: 180 * 24 * 60 * 60,
  httpOnly: true,
  secure: true,
  sameSite: "lax",
} as const;

const htmlLangs: Record<Language, string> = { pt: "pt-PT", en: "en-GB" };

type Asked = {
  /** The address's `?lang=`. */
  query: string | null;
  /** The `lume_lang` cookie. */
  cookie: string | undefined;
  acceptLanguage: string | null;
};

/**
 * The language asked: the address's `?lang=`, then the `lume_lang` cookie, then the first of
 * `Accept-Language`'s languages, by its `q`, that's Portuguese or English; otherwise Portuguese. A
 * `?lang=` or a cookie that names neither is ignored, as if there were none.
 */
function languageAsked({ query, cookie, acceptLanguage }: Asked): Language {
  return languageNamed(query) ?? languageNamed(cookie) ?? languageAccepted(acceptLanguage);
}

/** The language a value names, exactly: `pt` or `en`. */
function languageNamed(value: string | null | undefined): Language | undefined {
  return value === "pt" || value === "en" ? value : undefined;
}

/** The first of `Accept-Language`'s languages, by its `q`, that's Portuguese or English; or Portuguese. */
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

/**
 * The language switch's link to a path and query in a language: the same address, with `?lang=`
 * and `choose=1`, which the proxy turns into the `lume_lang` cookie. `/quinta-x?grape=Baga` in
 * English is `/quinta-x?grape=Baga&lang=en&choose=1`.
 */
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
  languageAccepted,
  languageAsked,
  languageCookie,
  languageCookieOptions,
  languageHeader,
  languageNamed,
};
