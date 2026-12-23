import { schemas } from "@cantilevr/lume-api-client";
import { type Language, languageNamed } from "./language";

const ADDRESS_HEADER = "x-lume-address";

const URL_HEADER = "x-lume-url";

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

function languageInUrl(pathAndQuery: string): { language?: Language; without: string } {
  const start = pathAndQuery.indexOf("?");
  if (start === -1) return { without: pathAndQuery };

  const query = new URLSearchParams(pathAndQuery.slice(start));
  const language = languageNamed(query.get("lang"));
  query.delete("lang");
  const rest = query.toString();
  return { language, without: `${pathAndQuery.slice(0, start)}${rest ? `?${rest}` : ""}` };
}

export { ADDRESS_HEADER, addressOf, languageInUrl, URL_HEADER };
