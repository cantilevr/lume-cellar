import * as Sentry from "@sentry/nextjs";
import { headers } from "next/headers";
import { log } from "./log";
import { requestIdHeader } from "./request";

/**
 * A failure a page shows without, rather than failing: its error line, with the request's id, and
 * its event in Sentry, with what it was doing as its context.
 */
async function reportFailure(error: unknown, context: string, fields: Record<string, string>) {
  const id = (await headers()).get(requestIdHeader) ?? "";
  log("error", { id, error: error instanceof Error ? error.message : String(error), ...fields });
  Sentry.withScope((scope) => {
    scope.setTag("request_id", id);
    scope.setContext(context, fields);
    Sentry.captureException(error);
  });
}

export { reportFailure };
