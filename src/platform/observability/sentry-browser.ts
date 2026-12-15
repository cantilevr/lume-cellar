import {
  browserApiErrorsIntegration,
  captureException,
  dedupeIntegration,
  eventFiltersIntegration,
  functionToStringIntegration,
  globalHandlersIntegration,
  init,
  linkedErrorsIntegration,
  setTag,
} from "@sentry/nextjs";
import { sentryOptions, type SentrySettings } from "./sentry";

/** The browser's Sentry, with no tracing, replay or sessions: only errors. */
function startSentry(settings: SentrySettings, requestId: string) {
  init({
    ...sentryOptions(settings),
    defaultIntegrations: false,
    integrations: [
      eventFiltersIntegration(),
      functionToStringIntegration(),
      browserApiErrorsIntegration(),
      globalHandlersIntegration(),
      linkedErrorsIntegration(),
      dedupeIntegration(),
    ],
  });
  setTag("request_id", requestId);
}

export { captureException, startSentry };
