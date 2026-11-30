import { defineConfig, devices } from "@playwright/test";

/**
 * Tests de parcours en mode « memoire » : l'application est construite avec un
 * dépôt de données local, sans Supabase. Les règles de sécurité de la base sont
 * testées séparément (pnpm test:db).
 */
const PORT = 3100;
const executablePath = process.env.PW_CHROMIUM;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "fr-FR",
    timezoneId: "Europe/Paris",
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: [
    { name: "ordinateur", use: { ...devices["Desktop Chrome"], viewport: { width: 1360, height: 900 } } },
    { name: "iphone", use: { ...devices["iPhone 15"], browserName: "chromium", defaultBrowserType: "chromium" } },
  ],
  webServer: {
    command: `pnpm exec next start -p ${PORT}`,
    url: `http://localhost:${PORT}/connexion`,
    reuseExistingServer: !process.env.CI,
    env: { NEXT_PUBLIC_DATA_BACKEND: "memoire" },
  },
});
