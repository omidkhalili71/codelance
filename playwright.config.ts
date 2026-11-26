import { defineConfig, devices } from "@playwright/test";

const mailPort = 9880;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3200",
    trace: "on-first-retry",
    // The Playwright CDN is not reachable from this machine, so the system
    // Chrome install is used instead of a downloaded Chromium build.
    channel: "chrome",
  },
  projects: [{ name: "chrome", use: { ...devices["Desktop Chrome"] } }],
  // A dedicated port, so a dev server left running on 3000 without the
  // variables below can never be mistaken for the test target.
  webServer: [
    {
      command: "node e2e/mock-email-server.mjs",
      reuseExistingServer: false,
      stdout: "ignore",
      url: `http://127.0.0.1:${mailPort}/health`,
    },
    {
      // `next dev` allows a single instance per project, so the suite builds and
      // serves the production bundle instead of fighting a dev server on 3000.
      command: "npm run build && npx next start -p 3200",
      env: {
        // Nothing here may reach the real inbox: the endpoint is the local mock
        // and the recipient is a reserved address that accepts no mail.
        CONTACT_FROM_EMAIL: "onboarding@resend.dev",
        CONTACT_RATE_LIMIT: "50",
        CONTACT_TO_EMAIL: "e2e-inbox@example.test",
        RESEND_API_URL: `http://127.0.0.1:${mailPort}/emails`,
      },
      reuseExistingServer: false,
      timeout: 300_000,
      url: "http://localhost:3200",
    },
  ],
});
