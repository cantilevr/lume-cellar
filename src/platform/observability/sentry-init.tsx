"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import { sentryOptions, type SentrySettings } from "./sentry";

type Props = {
  settings: SentrySettings | undefined;
  requestId: string;
};

function SentryInit({ settings, requestId }: Props) {
  useEffect(() => {
    if (!settings) return;
    if (!Sentry.isInitialized()) Sentry.init(sentryOptions(settings));
    Sentry.setTag("request_id", requestId);
  }, [settings, requestId]);
  return null;
}

function reportBrowserError(error: unknown) {
  if (error instanceof Error && "digest" in error) return;
  Sentry.captureException(error);
}

export { reportBrowserError, SentryInit };
