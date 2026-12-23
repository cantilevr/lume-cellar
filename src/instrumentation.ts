import * as Sentry from "@sentry/nextjs";
import type { Instrumentation } from "next";
import { log } from "@/platform/observability/log";
import { REQUEST_ID_HEADER } from "@/platform/observability/request";
import { sentryOptions } from "@/platform/observability/sentry";
import { sentrySettings } from "@/platform/observability/sentry-settings";

export function register() {
  const settings = sentrySettings();
  if (settings) Sentry.init(sentryOptions(settings));
  else if (process.env.SENTRY_DSN)
    log("error", { error: "SENTRY_DSN isn't a DSN, so Sentry is off" });
}

export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  const id = String(request.headers[REQUEST_ID_HEADER]);
  log("error", {
    id,
    method: request.method,
    path: request.path.split("?")[0],
    error: error instanceof Error ? error.message : String(error),
  });

  Sentry.withScope((scope) => {
    scope.setTag("request_id", id);
    scope.setContext("nextjs", { route: context.routePath, route_type: context.routeType });
    Sentry.captureException(error);
  });
};
