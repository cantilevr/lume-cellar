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
 * The address a path would be a seller's at: its first segment, when it's shaped as the API's
 * addresses are. None for `/`, `/_fail` or `/favicon.ico`, whose language then costs no call.
 */
function addressOf(pathname: string) {
  const segment = pathname.split("/")[1] ?? "";
  return schemas.claimAddressBodyAddressRegExp.test(segment) ? segment : undefined;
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

export { addressHeader, addressOf, languageInUrl, urlHeader };
