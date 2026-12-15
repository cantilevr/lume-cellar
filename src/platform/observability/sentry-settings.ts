import { log } from "./log";
import type { SentrySettings } from "./sentry";

/** Read once, when the server starts. A DSN that isn't an address leaves Sentry off, and says so. */
function readSettings(): SentrySettings | undefined {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return undefined;
  if (!URL.canParse(dsn)) {
    log("error", { error: "SENTRY_DSN isn't an address, so Sentry doesn't start" });
    return undefined;
  }
  return {
    dsn,
    environment: process.env.SENTRY_ENVIRONMENT,
    release: process.env.SENTRY_RELEASE,
  };
}

const settings = readSettings();
const origin = settings && new URL(settings.dsn).origin;

function sentrySettings() {
  return settings;
}

function sentryOrigin() {
  return origin;
}

export { sentryOrigin, sentrySettings };
