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

  for (const role of ROLES) {
    const email = process.env[role.emailVar];
    const otp   = process.env[role.otpVar];

    if (!email || !otp) {
      missing.push(`  ${role.file}: set ${role.emailVar} and ${role.otpVar} in tests/.env.${TEST_ENV}`);
      continue;
    }

    const creds = await loginWithOtp(TEST_ENV, email, otp);
    const state = playwrightStorageState(creds, APP_BASE_URL);
    writeFileSync(path.join(authDir, role.file), JSON.stringify(state, null, 2));
    console.log(`[auth-setup] ✓ ${email} → ${role.file}`);
  }

  if (missing.length > 0) {
    throw new Error(
      `[auth-setup] Missing credentials — add these to tests/.env.${TEST_ENV}:\n` +
      missing.join('\n'),
    );
  }
});
