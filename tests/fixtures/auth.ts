/**
 * Shared auth fixture for all test pillars.
 * Reads test credentials from tests/.env.{local|staging|prod} — never committed.
 * Returns authToken + orgId + userId via OTP login against the target environment.
 * (SalesLife uses orgId/userId in localStorage — no separate tenant ID concept.)
 */

import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export type TestEnv = 'local' | 'staging' | 'prod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export interface TestCredentials {
  token: string;
  orgId: string;
  userId: string;
  email: string;
  apiBaseUrl: string;
  appBaseUrl: string;
}

interface EnvVars {
  TEST_USER_EMAIL: string;
  TEST_USER_OTP: string;
  API_BASE_URL: string;
  APP_BASE_URL: string;
  OTP_REQUEST_PATH?: string;
  OTP_VERIFY_PATH?: string;
}

const TESTS_DIR = resolve(__dirname, '..');
const ENV_FILE_CACHE = new Map<TestEnv, EnvVars>();

function loadEnvFile(env: TestEnv): EnvVars {
  if (ENV_FILE_CACHE.has(env)) return ENV_FILE_CACHE.get(env)!;

  const filePath = resolve(TESTS_DIR, `.env.${env}`);
  if (!existsSync(filePath)) {
    throw new Error(
      `[auth] Missing env file: ${filePath}\n` +
      `Create it with: TEST_USER_EMAIL, TEST_USER_OTP, API_BASE_URL, APP_BASE_URL`
    );
  }

  const raw = readFileSync(filePath, 'utf-8');
  const vars: Record<string, string> = {};
  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    vars[key] = val;
  }

  const required: (keyof EnvVars)[] = [
    'TEST_USER_EMAIL', 'TEST_USER_OTP', 'API_BASE_URL', 'APP_BASE_URL',
  ];
  for (const key of required) {
    if (!vars[key]) {
      throw new Error(`[auth] Missing required var "${key}" in ${filePath}`);
    }
  }

  const parsed = vars as unknown as EnvVars;
  ENV_FILE_CACHE.set(env, parsed);
  return parsed;
}

/**
 * Performs OTP login against the target environment.
 * Steps:
 *   1. POST {API_BASE_URL}/{OTP_REQUEST_PATH} with email
 *   2. POST {API_BASE_URL}/{OTP_VERIFY_PATH} with email + OTP
 * Returns authToken + orgId + userId from the OTP-verify response.
 *
 * Pass emailOverride / otpOverride to authenticate as a specific role without
 * changing the env file (e.g. admin, customer-admin).
 */
export async function loginWithOtp(
  env: TestEnv = 'local',
  emailOverride?: string,
  otpOverride?: string,
): Promise<TestCredentials> {
  const vars = loadEnvFile(env);
  const TEST_USER_EMAIL = emailOverride ?? vars.TEST_USER_EMAIL;
  const TEST_USER_OTP   = otpOverride  ?? vars.TEST_USER_OTP;
  const { API_BASE_URL, APP_BASE_URL } = vars;
  const otpRequestPath = vars.OTP_REQUEST_PATH ?? 'api/auth/otp/request';
  const otpVerifyPath = vars.OTP_VERIFY_PATH ?? 'api/auth/otp/verify';

  const requestUrl = `${API_BASE_URL.replace(/\/$/, '')}/${otpRequestPath}`;
  const verifyUrl  = `${API_BASE_URL.replace(/\/$/, '')}/${otpVerifyPath}`;

  // Step 1: request OTP
  const requestRes = await fetch(requestUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: TEST_USER_EMAIL }),
  });

  if (!requestRes.ok) {
    const text = await requestRes.text();
    throw new Error(`[auth] OTP request failed (${requestRes.status}): ${text}`);
  }

  // Step 2: verify OTP
  const verifyRes = await fetch(verifyUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: TEST_USER_EMAIL, otp: TEST_USER_OTP  }),
  });

  if (!verifyRes.ok) {
    const text = await verifyRes.text();
    throw new Error(`[auth] OTP verify failed (${verifyRes.status}): ${text}`);
  }

  const data = await verifyRes.json() as {
    token?: string | { id: string };
    authToken?: string | { id: string; userId?: string };
    orgId?: string;
    userId?: string;
  };

  // API returns authToken as either a plain string or an object { id, userId, ... }
  const rawToken = data.token ?? data.authToken;
  const token = rawToken && typeof rawToken === 'object' ? (rawToken as { id: string }).id : rawToken as string | undefined;
  const orgId = data.orgId ?? '';
  const userId = data.userId ?? (rawToken && typeof rawToken === 'object' ? (rawToken as { userId?: string }).userId ?? '' : '');

  if (!token) {
    throw new Error(`[auth] OTP verify succeeded but no token in response: ${JSON.stringify(data)}`);
  }

  return {
    token,
    orgId,
    userId,
    email: TEST_USER_EMAIL,
    apiBaseUrl: API_BASE_URL,
    appBaseUrl: APP_BASE_URL,
  };
}

/** Returns auth headers for use in fetch calls during tests */
export function authHeaders(creds: TestCredentials): Record<string, string> {
  return {
    authToken: creds.token,
    'Content-Type': 'application/json',
  };
}

/**
 * Call immediately after page.goto() to fail fast when auth redirected to login.
 * Without this, tests sit on the login page until the 60s timeout with no useful error.
 */
export async function assertNotLoginPage(
  page: import('@playwright/test').Page,
  role?: string,
): Promise<void> {
  const url = page.url();
  const onLogin = url.includes('/auth/login') || url.includes('/auth/verify');
  if (!onLogin) return;

  const roleFile =
    role === 'admin' ? 'admin.json'
    : role === 'customerAdmin' ? 'customer-admin.json'
    : 'user.json';

  throw new Error(
    `[auth] Redirected to login page${role ? ` (role: ${role})` : ''}.\n` +
    `  Token in tests/e2e/.auth/${roleFile} is expired or invalid.\n` +
    `  Fix: npx playwright test --project=setup\n` +
    `  If admin/customerAdmin OTP fails: update TEST_ADMIN_OTP / TEST_CUSTOMER_ADMIN_OTP in tests/.env.local`,
  );
}

/** Playwright-compatible storage state for localStorage-based auth */
export function playwrightStorageState(creds: TestCredentials, appBaseUrl?: string): object {
  const origin = appBaseUrl ?? creds.appBaseUrl;
  return {
    cookies: [],
    origins: [
      {
        origin,
        localStorage: [
          { name: 'authToken', value: creds.token },
          { name: 'orgId', value: creds.orgId },
          { name: 'userId', value: creds.userId },
          { name: 'email', value: creds.email },
          // Required to skip onboarding/enrichment redirects on app load
          { name: 'isOnboardingDone', value: 'true' },
          { name: 'isEnrichmentDone', value: 'true' },
        ],
      },
    ],
  };
}
