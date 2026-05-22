import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load test credentials from tests/.env.local (contains TEST_USER_EMAIL, TEST_*_OTP, etc.)
dotenv.config({ path: path.resolve(__dirname, 'tests', '.env.local') });

export default defineConfig({
  testDir: './tests/e2e/specs',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,

  reporter: [
    ['html', { outputFolder: 'tests/e2e/reports', open: 'never' }],
    ['list'],
    ['json', { outputFile: 'tests/e2e/reports/test-results.json' }],
    ['./tests/e2e/reporters/suggestedFixReporter.ts'],
  ],

  globalTeardown: './tests/e2e/globalTeardown.ts',

  use: {
    baseURL: process.env.TEST_BASE_URL || 'https://staging.saleslife.ai',
    screenshot: 'only-on-failure',
    screenshotsPath: 'tests/e2e/screenshots',
    video: 'off',
    trace: 'retain-on-failure',
    headless: true,
  },

  projects: [
    // Setup project: authenticate all roles and save storage state
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
    },

    // Main tests use saved auth state
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
      dependencies: ['setup'],
    },
  ],

  outputDir: 'tests/e2e/screenshots',
});
