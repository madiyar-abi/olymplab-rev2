import { defineConfig, devices } from "@playwright/test";

// Дымовые e2e-тесты против production-сборки: `npm run build && npm run e2e`.
// Файлы *.e2e.ts, чтобы их не подхватывал Vitest.
export default defineConfig({
  testDir: "e2e",
  testMatch: "*.e2e.ts",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: "http://localhost:3123", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: "pages.e2e.ts" },
  ],
  webServer: { command: "npx next start -p 3123", url: "http://localhost:3123", reuseExistingServer: !process.env.CI },
});
