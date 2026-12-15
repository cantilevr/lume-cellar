import { afterEach, describe, expect, it, vi } from "vitest";

async function freshSettings() {
  vi.resetModules();
  return import("@/platform/observability/sentry-settings");
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Sentry's settings", () => {
  it("are read from the environment, and Sentry's origin from the DSN", async () => {
    vi.stubEnv("SENTRY_DSN", "https://key@o1.ingest.de.sentry.io/2");
    vi.stubEnv("SENTRY_ENVIRONMENT", "production");
    vi.stubEnv("SENTRY_RELEASE", "lume-cellar@0.1.3");

    const { sentryOrigin, sentrySettings } = await freshSettings();

    expect(sentrySettings()).toEqual({
      dsn: "https://key@o1.ingest.de.sentry.io/2",
      environment: "production",
      release: "lume-cellar@0.1.3",
    });
    expect(sentryOrigin()).toBe("https://o1.ingest.de.sentry.io");
  });

  it("leave Sentry off without a DSN", async () => {
    vi.stubEnv("SENTRY_DSN", "");

    const { sentryOrigin, sentrySettings } = await freshSettings();

    expect(sentrySettings()).toBeUndefined();
    expect(sentryOrigin()).toBeUndefined();
  });

  for (const dsn of [
    "not an address",
    "https://o1.ingest.de.sentry.io",
    "https://key@o1.ingest.de.sentry.io/",
  ]) {
    it(`leave Sentry off when the DSN isn't one: ${dsn}`, async () => {
      vi.stubEnv("SENTRY_DSN", dsn);

      const { sentryOrigin, sentrySettings } = await freshSettings();

      expect(sentrySettings()).toBeUndefined();
      expect(sentryOrigin()).toBeUndefined();
    });
  }
});
