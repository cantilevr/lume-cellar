import type { SentrySettings } from "./sentry";

/** A DSN as Sentry reads it: an address with the project's key and, last in its path, its id. */
function isDsn(dsn: string) {
  if (!URL.canParse(dsn)) return false;
  const { username, pathname } = new URL(dsn);
  return username !== "" && /\/\w+$/.test(pathname);
}

function readSettings(): SentrySettings | undefined {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn || !isDsn(dsn)) return undefined;
  return {
    dsn,
    environment: process.env.SENTRY_ENVIRONMENT,
    release: process.env.SENTRY_RELEASE,
  };
}

const settings = readSettings();
const origin = settings && new URL(settings.dsn).origin;

/** Read once by each server bundle, as it loads; undefined without a DSN, or with one that isn't one. */
function sentrySettings() {
  return settings;
}

function sentryOrigin() {
  return origin;
}

export { sentryOrigin, sentrySettings };
