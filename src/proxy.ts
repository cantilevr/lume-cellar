import { type NextRequest, NextResponse } from "next/server";
import { addressHeader, addressOf } from "@/platform/i18n/address";
import { logRequest, requestIdHeader, requestIdOf } from "@/platform/observability/request";
import { sentryOrigin } from "@/platform/observability/sentry-settings";
import { contentSecurityPolicy, newNonce } from "@/platform/security/content-security-policy";

export function proxy(request: NextRequest) {
  const id = requestIdOf(request.headers);
  logRequest(id, request);
  const address = addressOf(request.nextUrl.pathname);
  if (address && address !== address.toLowerCase()) return lowercased(request, address);
  const policy = contentSecurityPolicy(newNonce(), {
    development: process.env.NODE_ENV === "development",
    sentryOrigin: sentryOrigin(),
  });
  const headers = new Headers(request.headers);
  headers.set("content-security-policy", policy);
  headers.set(requestIdHeader, id);
  if (address) headers.set(addressHeader, address);
  else headers.delete(addressHeader);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("content-security-policy", policy);
  return response;
}

/** The same page, with the address in lowercase, as the API keeps it: `/Quinta-X` is `/quinta-x`. */
function lowercased(request: NextRequest, address: string) {
  const url = request.nextUrl.clone();
  url.pathname = `/${address.toLowerCase()}${url.pathname.slice(address.length + 1)}`;
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
