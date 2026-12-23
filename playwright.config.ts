import { defineConfig } from "@playwright/test";
import { API_URL } from "./e2e/support/services";

const PORT = 3100;
const SENTRY_PORT = 3101;

export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: `http://localhost:${PORT}` },
  webServer: [
    {
      command: "node e2e/sentry-collector.ts",
      env: { PORT: String(SENTRY_PORT) },
      url: `http://localhost:${SENTRY_PORT}/events`,
      reuseExistingServer: !process.env.CI,
    },
    {
      // The sitemap index's data cache starts empty, so a run doesn't read a past run's sellers.
      command: "rm -rf .next/standalone/.next/cache/fetch-cache && pnpm start",
      env: {
        PORT: String(PORT),
        LUME_API_URL: API_URL,
        SITE_URL: `http://localhost:${PORT}`,
        LUME_TEST_FAILURES: "1",
        SENTRY_DSN: `http://public@localhost:${SENTRY_PORT}/1`,
        SENTRY_ENVIRONMENT: "test",
        SENTRY_RELEASE: "lume-cellar@test",
      },
      url: `http://localhost:${PORT}/_health`,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
