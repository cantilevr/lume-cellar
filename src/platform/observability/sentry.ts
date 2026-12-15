import type { ErrorEvent } from "@sentry/nextjs";

type SentrySettings = {
  dsn: string;
  environment: string | undefined;
  release: string | undefined;
};

function sentrySettings(): SentrySettings | undefined {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return undefined;
  return {
    dsn,
    environment: process.env.SENTRY_ENVIRONMENT,
    release: process.env.SENTRY_RELEASE,
  };
}

function sentryOrigin() {
  const dsn = process.env.SENTRY_DSN;
  return dsn ? new URL(dsn).origin : undefined;
}

/** sendDefaultPii off still lets the server's SDK send the buyer's IP, so it's dropped here too. */
function withoutPersonalData(event: ErrorEvent) {
  delete event.user;
  if (event.request) {
    delete event.request.headers;
    delete event.request.cookies;
  }
  return event;
}

function sentryOptions(settings: SentrySettings) {
  return { ...settings, sendDefaultPii: false, beforeSend: withoutPersonalData };
}

export { sentryOptions, sentryOrigin, type SentrySettings, sentrySettings };
