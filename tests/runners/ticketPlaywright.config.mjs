// Standalone Playwright config used by the ticket-run.mjs adversarial pillar.
//
// The main playwright.config.ts pins testDir to tests/e2e/specs/, which silently
// hides per-ticket adversarial specs at tests/tickets/<TICKET>/specs/adversarial/.
// This config reads the target dir + output paths from environment variables that
// the runner sets per ticket, so each invocation points at a different spec dir.
//
// Inputs (set by runAdversarialPillar in ticket-run.mjs):
//   TICKET_SPECS_DIR             — absolute path to <TICKET>/specs/adversarial/
//   PLAYWRIGHT_HTML_REPORT       — output folder for the html reporter
//   PLAYWRIGHT_JSON_OUTPUT_NAME  — output file for the json reporter
//
// No `setup` project here — ticket adversarial specs are API-driven (RBAC, IDOR,
// injection, fuzz) and use the `request` fixture directly. If a future ticket
// needs storage-state auth, the spec should set it via test.use({ storageState }).

import { defineConfig, devices } from '@playwright/test';

const specsDir = process.env.TICKET_SPECS_DIR;
if (!specsDir) {
  throw new Error('TICKET_SPECS_DIR env var is required when using ticketPlaywright.config.mjs');
}

export default defineConfig({
  testDir: specsDir,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,

  reporter: [
    ['html', { outputFolder: process.env.PLAYWRIGHT_HTML_REPORT, open: 'never' }],
    ['list'],
    ['json', { outputFile: process.env.PLAYWRIGHT_JSON_OUTPUT_NAME }],
  ],

  use: {
    baseURL: process.env.TEST_BASE_URL || 'https://staging.saleslife.ai',
    screenshot: 'only-on-failure',
    video: 'off',
    trace: 'retain-on-failure',
    headless: true,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
