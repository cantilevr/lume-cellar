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

function startSentry(settings: SentrySettings, requestId: string) {
  init({
    ...sentryOptions(settings),
    // Errors alone: no tracing, replay or sessions, which would ask Sentry to keep the buyer's IP.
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
