import { defineConfig } from "@playwright/test";

const port = 3100;

export default defineConfig({
  testDir: "e2e",
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: `http://localhost:${port}` },
  webServer: {
    command: "pnpm start",
    env: { PORT: String(port) },
    url: `http://localhost:${port}/_health`,
    reuseExistingServer: !process.env.CI,
  },
});
