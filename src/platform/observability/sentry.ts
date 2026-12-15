import type { init } from "@sentry/nextjs";

type SentrySettings = {
  dsn: string;
  environment: string | undefined;
  release: string | undefined;
};

/** No buyer's IP address, cookie or header, from the server or the browser. */
function sentryOptions(settings: SentrySettings) {
  return {
    ...settings,
    dataCollection: { userInfo: false, cookies: false, httpHeaders: false },
  } satisfies Parameters<typeof init>[0];
}

export { sentryOptions, type SentrySettings };
