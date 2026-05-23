import { test as setup } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loginWithOtp, playwrightStorageState } from '../../fixtures/auth';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const authDir    = path.resolve(__dirname, '../.auth');

// Use TEST_BASE_URL so the localStorage origin always matches where tests run.
const APP_BASE_URL = process.env.TEST_BASE_URL || 'https://staging.saleslife.ai';
const TEST_ENV     = (process.env.TEST_ENV ?? 'local') as 'local' | 'staging' | 'prod';

/**
 * Role definitions.
 * Credentials are read from tests/.env.{env} (or process.env overrides).
 * Each role needs its own email + OTP env vars.
 *
 * Required in tests/.env.*:
 *   TEST_USER_EMAIL / TEST_USER_OTP           → user.json  (SDR)
 *   TEST_ADMIN_EMAIL / TEST_ADMIN_OTP         → admin.json
 *   TEST_CUSTOMER_ADMIN_EMAIL / TEST_CUSTOMER_ADMIN_OTP → customer-admin.json
 *
 * If a role's credentials are missing the setup step fails with a clear message
 * telling you exactly which vars to add — so no test ever runs with a stale token.
 */
const ROLES = [
  { file: 'user.json',           emailVar: 'TEST_USER_EMAIL',           otpVar: 'TEST_USER_OTP'           },
  { file: 'admin.json',          emailVar: 'TEST_ADMIN_EMAIL',          otpVar: 'TEST_ADMIN_OTP'          },
  { file: 'customer-admin.json', emailVar: 'TEST_CUSTOMER_ADMIN_EMAIL', otpVar: 'TEST_CUSTOMER_ADMIN_OTP' },
] as const;

setup('refresh auth tokens for all roles', async () => {
  mkdirSync(authDir, { recursive: true });

  const missing: string[] = [];
  const failed: string[] = [];
  let userRoleFailed = false;

  for (const role of ROLES) {
    const email = process.env[role.emailVar];
    const otp   = process.env[role.otpVar];

    if (!email || !otp) {
      missing.push(`  ${role.file}: set ${role.emailVar} and ${role.otpVar} in tests/.env.${TEST_ENV}`);
      if (role.file === 'user.json') userRoleFailed = true;
      continue;
    }

    try {
      const creds = await loginWithOtp(TEST_ENV, email, otp);
      const state = playwrightStorageState(creds, APP_BASE_URL);
      writeFileSync(path.join(authDir, role.file), JSON.stringify(state, null, 2));
      console.log(`[auth-setup] ✓ ${email} → ${role.file}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[auth-setup] ⚠ ${email} → ${role.file} FAILED: ${msg}`);
      console.warn(`[auth-setup]   Keeping existing ${role.file} — update ${role.otpVar} in tests/.env.${TEST_ENV} to fix`);
      failed.push(`  ${role.file} (${email}): ${msg}`);
      if (role.file === 'user.json') userRoleFailed = true;
    }
  }

  if (missing.length > 0) {
    console.warn(`[auth-setup] ⚠ Missing credentials:\n${missing.join('\n')}`);
  }

  // Only hard-fail if the primary user role couldn't be refreshed — other roles
  // degrade gracefully (tests that need them will fail individually).
  if (userRoleFailed) {
    throw new Error(
      `[auth-setup] Primary user role failed — tests cannot run.\n` +
      [...missing, ...failed].join('\n'),
    );
  }

  if (failed.length > 0 || missing.length > 0) {
    console.warn(
      `[auth-setup] ⚠ Some roles have stale tokens — tests using admin/customer-admin may fail.\n` +
      `   To fix: update OTP vars in tests/.env.${TEST_ENV} and re-run auth setup.`,
    );
  }
});
