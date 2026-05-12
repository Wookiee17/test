import { test as setup } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const authDir = path.resolve(__dirname, '../.auth');

/**
 * Auth setup for E2E tests.
 * Auth tokens are pre-saved in tests/e2e/.auth/*.json via previous login sessions.
 * This file documents the expected storage state locations — no active login is performed here.
 *
 * Storage state files:
 *   - SDR role:            tests/e2e/.auth/user.json
 *   - Admin role:          tests/e2e/.auth/admin.json
 *   - Customer Admin role: tests/e2e/.auth/customer-admin.json
 *
 * These are referenced in playwright.config.ts via the `storageState` option in each project.
 * If tokens expire, re-run login manually and save the new state.
 */

setup('verify auth state files exist', async () => {
  const fs = await import('fs');
  const files = ['user.json', 'admin.json', 'customer-admin.json'];
  for (const file of files) {
    const filePath = path.join(authDir, file);
    if (!fs.existsSync(filePath)) {
      throw new Error(
        `Auth state file missing: ${filePath}\n` +
        `Run a manual login for the corresponding role and save the storage state.`
      );
    }
  }
});
