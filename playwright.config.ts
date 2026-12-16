import { defineConfig } from "@playwright/test";
import { apiUrl } from "./e2e/support/services";

const port = 3100;
const sentryPort = 3101;

export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: `http://localhost:${port}` },
  webServer: [
    {
      command: "node e2e/sentry-collector.ts",
      env: { PORT: String(sentryPort) },
      url: `http://localhost:${sentryPort}/events`,
      reuseExistingServer: !process.env.CI,
    },
    {
      // The sitemap index's data cache starts empty, so a run doesn't read a past run's sellers.
      command: "rm -rf .next/standalone/.next/cache/fetch-cache && pnpm start",
      env: {
        PORT: String(port),
        LUME_API_URL: apiUrl,
        SITE_URL: `http://localhost:${port}`,
        LUME_TEST_FAILURES: "1",
        SENTRY_DSN: `http://public@localhost:${sentryPort}/1`,
        SENTRY_ENVIRONMENT: "test",
        SENTRY_RELEASE: "lume-cellar@test",
      },
      url: `http://localhost:${port}/_health`,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
