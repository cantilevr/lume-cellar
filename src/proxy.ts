import { type NextRequest, NextResponse } from "next/server";
import { logRequest, requestIdHeader, requestIdOf } from "@/platform/observability/request";
import { sentryOrigin } from "@/platform/observability/sentry-settings";
import { contentSecurityPolicy, newNonce } from "@/platform/security/content-security-policy";

export function proxy(request: NextRequest) {
  const id = requestIdOf(request.headers);
  logRequest(id, request);
  const policy = contentSecurityPolicy(newNonce(), {
    development: process.env.NODE_ENV === "development",
    sentryOrigin: sentryOrigin(),
  });
  const headers = new Headers(request.headers);
  headers.set("content-security-policy", policy);
  headers.set(requestIdHeader, id);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("content-security-policy", policy);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
