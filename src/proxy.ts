import { type NextRequest, NextResponse } from "next/server";
import { addressHeader, addressOf, urlHeader } from "@/platform/i18n/address";
import { languageAsked, languageCookie, languageHeader } from "@/platform/i18n/language";
import { logRequest, requestIdHeader, requestIdOf } from "@/platform/observability/request";
import { sentryOrigin } from "@/platform/observability/sentry-settings";
import { contentSecurityPolicy, newNonce } from "@/platform/security/content-security-policy";

export function proxy(request: NextRequest) {
  const id = requestIdOf(request.headers);
  const language = languageAsked({
    query: request.nextUrl.searchParams.get("lang"),
    cookie: request.cookies.get(languageCookie)?.value,
    acceptLanguage: request.headers.get("accept-language"),
  });
  logRequest(id, request, language);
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
  headers.set(requestIdHeader, id);
  headers.set(languageHeader, language);
  headers.set(urlHeader, `${request.nextUrl.pathname}${request.nextUrl.search}`);
  if (typeof address === "object") headers.set(addressHeader, address.normal);
  else headers.delete(addressHeader);
  // Next.js answers its own 400 to a path it can't decode; `/` has no page, so it's "Page not found".
  const response =
    address === "undecodable"
      ? NextResponse.rewrite(new URL("/", request.url), { request: { headers } })
      : NextResponse.next({ request: { headers } });
  response.headers.set("content-security-policy", policy);
  return response;
}

/** The same page, at its address's normal form: `/Casa%2DFerreira/x` is `/casa-ferreira/x`. */
function normalized(request: NextRequest, { typed, normal }: { typed: string; normal: string }) {
  const url = request.nextUrl.clone();
  url.pathname = `/${normal}${url.pathname.slice(typed.length + 1)}`;
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
