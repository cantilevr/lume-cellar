import * as Sentry from "@sentry/nextjs";
import { headers } from "next/headers";
import { log } from "./log";
import { REQUEST_ID_HEADER } from "./request";

async function reportFailure(error: unknown, context: string, fields: Record<string, string>) {
  const id = (await headers()).get(REQUEST_ID_HEADER) ?? "";
  log("error", { id, error: error instanceof Error ? error.message : String(error), ...fields });

  Sentry.withScope((scope) => {
    scope.setTag("request_id", id);
    scope.setContext(context, fields);
    Sentry.captureException(error);
  });
}

export { reportFailure };
