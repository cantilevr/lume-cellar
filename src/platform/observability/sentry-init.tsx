"use client";

import { useEffect } from "react";
import type { SentrySettings } from "./sentry";

type SentryBrowser = typeof import("./sentry-browser");

let started: Promise<SentryBrowser> | undefined;

/** Loaded only once there's a DSN, and after the page, so a buyer's first load carries none of it. */
async function start(settings: SentrySettings, requestId: string) {
  const sentry = await import("./sentry-browser");
  sentry.startSentry(settings, requestId);
  return sentry;
}

type Props = {
  settings: SentrySettings | undefined;
  requestId: string;
};

function SentryInit({ settings, requestId }: Props) {
  useEffect(() => {
    if (settings && !started) started = start(settings, requestId);
  }, [settings, requestId]);
  return null;
}

/** A failure on the server, which comes with a digest, was already sent by onRequestError. */
async function reportBrowserError(error: unknown) {
  if (!started || (error instanceof Error && "digest" in error)) return;
  (await started).captureException(error);
}

export { reportBrowserError, SentryInit };
