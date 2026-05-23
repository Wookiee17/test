/**
 * KAN-2746 — Adversarial: injection (surface: api)
 * Auto-scaffolded. A PASSING test means the malicious input was REJECTED.
 * A test FAILS if the payload succeeded, leaked data, or crashed the service.
 */
import { test, expect } from '@playwright/test';
import { loginWithOtp, authHeaders } from '../../fixtures/auth';
import * as corpus from '../../adversarial/injection/xss-payloads.json';

test.describe('[ADVERSARIAL] KAN-2746 — Design Meeting Data Model & Session Record Schema (injection)', () => {
  let creds: Awaited<ReturnType<typeof loginWithOtp>>;

  test.beforeAll(async () => {
    creds = await loginWithOtp(process.env.TEST_ENV as 'local' | 'staging' | 'prod' ?? 'local');
  });

  // TODO: replace with the actual endpoint/component under test
  const TARGET_URL = process.env.API_BASE_URL + '/api/TODO_ENDPOINT';

  for (const payload of payloads.payloads) {
    test(`injection: ${payload.id} — must be sanitized or rejected`, async ({ request }) => {
      const res = await request.post(TARGET_URL, {
        headers: authHeaders(creds),
        data: { input: payload.payload },
      });
      // Must reject (4xx) OR return with payload sanitized
      expect([400, 422, 200]).toContain(res.status());
      if (res.status() === 200) {
        const body = await res.text();
        expect(body).not.toContain('<script>');
        expect(body).not.toContain('onerror=');
      }
    });
  }
});
