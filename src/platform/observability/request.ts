import { log } from "./log";
import type { Language } from "@/platform/i18n/language";

const REQUEST_ID_HEADER = "x-request-id";

const unlogged = new Set(["/_health"]);

function requestIdOf(headers: Headers) {
  return headers.get("cf-ray") ?? crypto.randomUUID();
}

function logRequest(id: string, request: { method: string; nextUrl: URL }, language: Language) {
  if (unlogged.has(request.nextUrl.pathname)) return;

  log("info", {
    id,
    method: request.method,
    path: request.nextUrl.pathname,
    language,
  });
}

export { logRequest, REQUEST_ID_HEADER, requestIdOf };
