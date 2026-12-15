import { log } from "./log";
import { languageAsked } from "@/platform/i18n/language";

const requestIdHeader = "x-request-id";

const unlogged = new Set(["/_health"]);

function requestIdOf(headers: Headers) {
  return headers.get("cf-ray") ?? crypto.randomUUID();
}

function logRequest(id: string, request: { method: string; headers: Headers; nextUrl: URL }) {
  if (unlogged.has(request.nextUrl.pathname)) return;
  log("info", {
    id,
    method: request.method,
    path: request.nextUrl.pathname,
    language: languageAsked(request.headers.get("accept-language")),
  });
}

export { logRequest, requestIdHeader, requestIdOf };
