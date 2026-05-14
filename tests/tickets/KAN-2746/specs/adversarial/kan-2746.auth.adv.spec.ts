/**
 * KAN-2746 — Adversarial: auth (surface: api)
 * Auto-scaffolded. A PASSING test means the malicious input was REJECTED.
 * A test FAILS if the payload succeeded, leaked data, or crashed the service.
 */
import { test, expect } from '@playwright/test';
import { loginWithOtp, authHeaders } from '../../fixtures/auth';
import * as corpus from '../../adversarial/auth/tampered-tokens.json';

test.describe('[ADVERSARIAL] KAN-2746 — Design Meeting Data Model & Session Record Schema (auth)', () => {
  let creds: Awaited<ReturnType<typeof loginWithOtp>>;

  test.beforeAll(async () => {
    creds = await loginWithOtp(process.env.TEST_ENV as 'local' | 'staging' | 'prod' ?? 'local');
  });

  // TODO: replace with the actual endpoint/component under test
  const TARGET_URL = process.env.API_BASE_URL + '/api/TODO_ENDPOINT';

  for (const tc of payloads.cases) {
    test(`auth: ${tc.id} — ${tc.description}`, async ({ request }) => {
      const headers = tc.token
        ? { authToken: tc.token, 'Content-Type': 'application/json' }
        : { 'Content-Type': 'application/json' };
      const res = await request.get(TARGET_URL, { headers });
      expect(res.status()).toBe(tc.expectedStatus);
    });
  }
});
