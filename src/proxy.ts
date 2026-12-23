import { type NextRequest, NextResponse } from "next/server";
import { ADDRESS_HEADER, addressOf, URL_HEADER } from "@/platform/i18n/address";
import {
  LANGUAGE_COOKIE,
  LANGUAGE_HEADER,
  languageAsked,
  languageCookieOptions,
  languageNamed,
} from "@/platform/i18n/language";
import { logRequest, REQUEST_ID_HEADER, requestIdOf } from "@/platform/observability/request";
import { sentryOrigin } from "@/platform/observability/sentry-settings";
import { contentSecurityPolicy, newNonce } from "@/platform/security/content-security-policy";

export function proxy(request: NextRequest) {
  const id = requestIdOf(request.headers);
  const language = languageAsked({
    query: request.nextUrl.searchParams.get("lang"),
    cookie: request.cookies.get(LANGUAGE_COOKIE)?.value,
    acceptLanguage: request.headers.get("accept-language"),
  });
  logRequest(id, request, language);

  if (request.nextUrl.searchParams.get("choose") === "1") return chosen(request);
  const address = addressOf(request.nextUrl.pathname);
  if (typeof address === "object" && address.typed !== address.normal) {
    return normalized(request, address);
  }

  const policy = contentSecurityPolicy(newNonce(), {
    development: process.env.NODE_ENV === "development",
    sentryOrigin: sentryOrigin(),
  });
  const headers = new Headers(request.headers);
  headers.set("content-security-policy", policy);
  headers.set(REQUEST_ID_HEADER, id);
  headers.set(LANGUAGE_HEADER, language);
  headers.set(URL_HEADER, `${request.nextUrl.pathname}${request.nextUrl.search}`);
  if (typeof address === "object") headers.set(ADDRESS_HEADER, address.normal);
  else headers.delete(ADDRESS_HEADER);

  // Next.js answers its own 400 to a path it can't decode; `/` has no page, so it's "Page not found".
  const response =
    address === "undecodable"
      ? NextResponse.rewrite(new URL("/", request.url), { request: { headers } })
      : NextResponse.next({ request: { headers } });
  response.headers.set("content-security-policy", policy);
  return response;
}

function chosen(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.searchParams.delete("choose");
  const response = NextResponse.redirect(url, 307);

  const language = languageNamed(url.searchParams.get("lang"));
  if (language) response.cookies.set(LANGUAGE_COOKIE, language, languageCookieOptions);
  return response;
}

function normalized(request: NextRequest, { typed, normal }: { typed: string; normal: string }) {
  const url = request.nextUrl.clone();
  url.pathname = `/${normal}${url.pathname.slice(typed.length + 1)}`;
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
