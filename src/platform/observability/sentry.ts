import type { init } from "@sentry/nextjs";

type SentrySettings = {
  dsn: string;
  environment: string | undefined;
  release: string | undefined;
};

function sentryOptions(settings: SentrySettings) {
  return {
    ...settings,
    dataCollection: { userInfo: false, cookies: false, httpHeaders: false },
  } satisfies Parameters<typeof init>[0];
}

export { sentryOptions, type SentrySettings };
