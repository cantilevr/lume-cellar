import { schemas } from "@cantilevr/lume-api-client";
import { type Language, languageNamed } from "./language";

/** The header the proxy passes a seller's address in, so `app/i18n.ts` can find their language. */
const addressHeader = "x-lume-address";

/**
 * The header the proxy passes the request's path and query in, which a layout can't read: the
 * shop's layout reads `?lang=` from it.
 */
const urlHeader = "x-lume-url";

/**
 * The seller's address a path's first segment would be, when it's shaped as the API's addresses
 * are: the segment as typed, and its normal form, decoded, trimmed and in lowercase, as the API keeps
 * it: `/Casa%2DFerreira` is `casa-ferreira`. `undecodable` when the segment's encoding isn't valid,
 * as `/%E0`'s; none for `/`, `/_fail` or `/favicon.ico`, whose language then costs no call.
 */
function addressOf(
  pathname: string,
): { typed: string; normal: string } | "undecodable" | undefined {
  const typed = pathname.split("/")[1] ?? "";
  let decoded: string;
  try {
    decoded = decodeURIComponent(typed);
  } catch {
    return "undecodable";
  }
  if (!schemas.claimAddressBodyAddressRegExp.test(decoded)) return undefined;
  return { typed, normal: decoded.trim().toLowerCase() };
}

/**
 * The language a path and query ask for with `?lang=`, if any, and the same path and query without
 * it: `/quinta-x?grape=Baga&lang=en` asks for `en`, and is `/quinta-x?grape=Baga` without it.
 */
function languageInUrl(pathAndQuery: string): { language?: Language; without: string } {
  const start = pathAndQuery.indexOf("?");
  if (start === -1) return { without: pathAndQuery };
  const query = new URLSearchParams(pathAndQuery.slice(start));
  const language = languageNamed(query.get("lang"));
  query.delete("lang");
  const rest = query.toString();
  return { language, without: `${pathAndQuery.slice(0, start)}${rest ? `?${rest}` : ""}` };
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

export { addressHeader, addressOf, choiceUrl, languageInUrl, urlHeader };
