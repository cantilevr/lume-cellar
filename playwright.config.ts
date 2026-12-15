import { defineConfig } from "@playwright/test";

const port = 3100;
const sentryPort = 3101;
const apiPort = 3102;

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
      command: "node e2e/api-stub.ts",
      env: { PORT: String(apiPort) },
      url: `http://localhost:${apiPort}/_health`,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "pnpm start",
      env: {
        PORT: String(port),
        LUME_API_URL: `http://localhost:${apiPort}`,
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
